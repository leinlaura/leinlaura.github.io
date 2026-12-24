"""Build public/ai-brief.json: today's hot AI topics with their most-discussed links.

Pulls ~31 days of AI stories from Hacker News (Algolia) plus AI blog RSS feeds, groups the
last 24h into topics (companies, trend terms, recurring title phrases), and ranks topics by
discussion and by how far above their 30-day baseline they are.
"""
import calendar
import html
import json
import math
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor

import feedparser

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "ai-brief.json")
UA = "leinlaura-ai-brief/1.0 (+https://leinlaura.github.io/ai)"
HN_API = "https://hn.algolia.com/api/v1/search_by_date"
HOURS, BASE_DAYS, MAX_TOPICS, PER_TOPIC, QUICK = 24, 30, 7, 3, 5

HN_QUERIES = [
    "AI", "LLM", "LLMs", "GPT", "ChatGPT", "Claude", "OpenAI", "Anthropic", "Gemini",
    "Llama", "Mistral", "DeepSeek", "Qwen", "language model", "AI model", "agents",
    "agentic", "AI agent", "inference", "MCP", "RAG", "Copilot", "Cursor", "Codex",
    "machine learning", "neural", "transformer", "embeddings", "diffusion", "prompt",
    "fine-tuning", "GPU", "Hugging Face", "Nvidia", "AGI", "vibe coding", "Ollama",
]
AI_RE = re.compile(
    r"\b(ai|a\.i\.|llms?|gpt[\w.-]*|chatgpt|claude|openai|anthropic|gemini|llama[\w.]*|mistral|deepseek|"
    r"qwen|language models?|ai models?|agents|agentic|ai agents?|coding agents?|inference|mcp|rag|copilot|cursor|"
    r"codex|machine learning|ml|neural|transformers?|embeddings?|diffusion|prompts?|prompting|fine-?tun\w*|"
    r"gpu|gpus|hugging ?face|nvidia|agi|vibe[- ]coding|ollama|genai|generative|chatbots?|reasoning|"
    r"tokens?|deep learning|model weights|open[- ]weights?|lora|quantiz\w*|gguf|vllm|pytorch|cuda|"
    r"devin|windsurf|perplexity|xai|grok|sora|midjourney|stable diffusion|multimodal|benchmarks?|evals?)\b", re.I)

# (feed url, source label, ai_only). ai_only=False feeds are filtered by AI_RE.
FEEDS = [
    ("https://simonwillison.net/atom/everything/", "simonwillison.net", False),
    ("https://www.latent.space/feed", "latent.space", True),
    ("https://huggingface.co/blog/feed.xml", "huggingface", True),
    ("https://openai.com/news/rss.xml", "openai", True),
    ("https://deepmind.google/blog/rss.xml", "deepmind", True),
    ("https://blog.google/technology/ai/rss/", "google ai", True),
    ("https://www.interconnects.ai/feed", "interconnects", True),
    ("https://magazine.sebastianraschka.com/feed", "raschka", True),
    ("https://lilianweng.github.io/index.xml", "lilianweng", True),
    ("https://eugeneyan.com/rss/", "eugeneyan", False),
    ("https://hamel.dev/index.xml", "hamel.dev", False),
    ("https://www.together.ai/blog/rss.xml", "together.ai", True),
    ("https://bair.berkeley.edu/blog/feed.xml", "bair", True),
    ("https://thegradient.pub/rss/", "the gradient", True),
    ("https://www.oneusefulthing.org/feed", "one useful thing", True),
    ("https://www.semianalysis.com/feed", "semianalysis", False),
    ("https://lobste.rs/t/ai.rss", "lobsters", True),
    ("https://techcrunch.com/category/artificial-intelligence/feed/", "techcrunch", True),
    ("https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", "the verge", True),
    ("https://www.technologyreview.com/topic/artificial-intelligence/feed", "mit tech review", True),
    ("https://blogs.nvidia.com/feed/", "nvidia", False),
    ("https://github.blog/feed/", "github blog", False),
    ("https://newsletter.pragmaticengineer.com/feed", "pragmatic engineer", False),
    ("https://martinfowler.com/feed.atom", "martinfowler", False),
]

# Companies / model families: label -> lowercase title n-grams.
ENTITIES = [
    ("Anthropic / Claude", ["anthropic", "claude"]),
    ("OpenAI / ChatGPT", ["openai", "chatgpt", "gpt", "codex", "sora"]),
    ("Google / Gemini", ["gemini", "deepmind", "gemma", "google ai"]),
    ("Meta / Llama", ["llama", "meta ai"]),
    ("DeepSeek", ["deepseek"]),
    ("Mistral", ["mistral"]),
    ("Qwen / Alibaba", ["qwen", "alibaba"]),
    ("Kimi / Moonshot", ["kimi", "moonshot"]),
    ("GLM / Zhipu", ["glm", "zhipu", "z.ai"]),
    ("Grok / xAI", ["grok", "xai"]),
    ("NVIDIA", ["nvidia", "cuda"]),
    ("Microsoft / Copilot", ["microsoft", "copilot"]),
    ("Apple", ["apple"]),
    ("Cursor", ["cursor"]),
    ("Hugging Face", ["hugging face", "huggingface"]),
]

# Trend terms: label -> title regexes ("CS:" prefix = case-sensitive).
TERMS = [
    ("software factory", [r"software factor(y|ies)", r"\bai factor(y|ies)\b", r"dark factor(y|ies)"]),
    ("local hosting", [r"local (hosting|llms?|models?|inference|ai)\b", r"self-?hosted? (llms?|models?|ai)", r"run(ning)? (llms?|models?|ai) locally", r"\bon-device\b", r"\bollama\b", r"llama\.cpp", r"lm studio"]),
    ("agents", [r"\bai agents?\b", r"\bagentic\b", r"\bagents\b", r"multi-agent"]),
    ("coding agents", [r"coding agents?", r"claude code", r"\bcodex\b", r"\bcursor\b", r"\bdevin\b", r"windsurf", r"background agents?", r"\bcopilot\b"]),
    ("vibe coding", [r"vibe[- ]cod\w*"]),
    ("MCP", [r"CS:\bMCP\b", r"model context protocol"]),
    ("context engineering", [r"context engineering", r"context windows?", r"context rot"]),
    ("RAG", [r"CS:\bRAG\b", r"retrieval[- ]augmented"]),
    ("reasoning models", [r"reasoning models?", r"chain[- ]of[- ]thought", r"test[- ]time compute", r"\bthinking models?\b"]),
    ("open weights", [r"open[- ]weights?", r"open[- ]source (llms?|models?|ai)"]),
    ("small models", [r"small (language )?models?", r"CS:\bSLMs?\b", r"tiny models?"]),
    ("fine-tuning", [r"fine-?tun\w*", r"CS:\bLoRA\b", r"\brlhf\b", r"post-training"]),
    ("quantization", [r"quantiz\w*", r"\bgguf\b", r"\b[248]-?bit\b"]),
    ("evals", [r"\bevals?\b", r"benchmarks?", r"leaderboard"]),
    ("prompt injection", [r"prompt injection", r"jailbreak\w*"]),
    ("AI safety", [r"ai safety", r"alignment", r"\bai risk\b", r"guardrails?"]),
    ("inference cost", [r"inference (cost|pricing|price)s?", r"cost per token", r"token (cost|pricing|price)s?", r"tokens? per second"]),
    ("GPUs & compute", [r"\bgpus?\b", r"\bh100s?\b", r"\bb200s?\b", r"data ?cent(er|re)s?", r"\btpus?\b"]),
    ("multimodal", [r"multimodal", r"vision[- ]language", r"\bvlms?\b", r"text[- ]to[- ](video|image|speech)"]),
    ("world models", [r"world models?"]),
    ("computer use", [r"computer[- ]use", r"browser agents?", r"browser use"]),
    ("synthetic data", [r"synthetic data"]),
    ("mixture of experts", [r"mixture[- ]of[- ]experts", r"CS:\bMoE\b"]),
    ("distillation", [r"distill\w*"]),
    ("spec-driven development", [r"spec[- ]driven", r"specs? (are|is) the new code"]),
    ("AI slop", [r"\bslop\b"]),
    ("AGI", [r"CS:\bAGI\b", r"superintelligence", r"\bASI\b"]),
    ("sovereign AI", [r"sovereign ai", r"ai sovereignty"]),
    ("AI bubble", [r"ai bubble", r"bubble"]),
]

STOP = set("""
a an the and or but of to in on for with at by from as is are was were be been being it its this that these those
i you he she we they them my our your their me us his her what which who whom how why when where than then so if
not no yes do does did done can could will would should may might must shall about into over under up down out off
new show ask hn tell via using use used uses vs versus just now more most less least very much many some any all
every each other another own same such only also too here there after before again still ever never get gets got
make makes made build built building one two three first last next way ways thing things need needs want wants
like work works working go going see say says said year years day days week weeks time times good best better bad
let lets im ive dont doesnt isnt cant wont youre why whats heres theres thats it's don't i'm i've can't won't
part pdf video 2023 2024 2025 2026 2027 jan feb mar apr may jun jul aug sep oct nov dec january february march
april june july august september october november december christmas holiday holidays year-end today launch launches
introducing announcing announces announced release released releases now available update updates beta preview guide
inc ltd co blog post posts article read free based without within between through really actually back
""".split())
GENERIC = set("""
ai llm llms model models agent agents agentic open source language large small coding code data software engineering
engineer engineers tool tools app apps generative genai machine learning ml neural network networks chatbot chatbots
human humans people world future era age inside behind company companies startup startups tech big lab labs
ask tell show hn system systems run running new
""".split()) | STOP
TOKEN_RE = re.compile(r"[^\W_](?:[\w.+#']*[^\W_+#])?[+#]*")
TRACKING = re.compile(r"^(utm_|ref$|ref_src|source$|fbclid|gclid|mc_)")


def clean(text, limit=300):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", text or ""))).strip()[:limit]


def domain_of(url):
    return urllib.parse.urlsplit(url).netloc.lower().removeprefix("www.")


def url_key(url):
    p = urllib.parse.urlsplit(url.strip())
    q = urllib.parse.urlencode([(k, v) for k, v in urllib.parse.parse_qsl(p.query) if not TRACKING.match(k)])
    return f"{domain_of(url)}{p.path.rstrip('/')}{'?' + q if q else ''}"


def http_json(url, retries=3):
    for i in range(retries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=30) as r:
                return json.load(r)
        except Exception as e:  # noqa: BLE001
            if i == retries - 1:
                print(f"fetch failed {url}: {e}", file=sys.stderr)
                return None
            time.sleep(2 * (i + 1))


def hn_hits(job):
    query, start, end = job
    params = {"query": query, "tags": "story", "hitsPerPage": 1000, "restrictSearchableAttributes": "title,url",
              "numericFilters": f"created_at_i>={start},created_at_i<{end},points>=5"}
    out = []
    for h in (http_json(HN_API + "?" + urllib.parse.urlencode(params)) or {}).get("hits", []):
        title = clean(h.get("title"))
        if not title or not AI_RE.search(f"{title} {h.get('url') or ''}"):
            continue
        hn = f"https://news.ycombinator.com/item?id={h['objectID']}"
        out.append({"url": h.get("url") or hn, "title": title, "source": "hacker news",
                    "published": int(h["created_at_i"]), "points": h.get("points") or 0,
                    "comments": h.get("num_comments") or 0, "discussion_url": hn})
    return out


def feed_items(feed):
    url, label, ai_only = feed
    try:
        parsed = feedparser.parse(url, agent=UA)
    except Exception as e:  # noqa: BLE001
        print(f"feed failed {url}: {e}", file=sys.stderr)
        return []
    out = []
    for e in parsed.entries:
        link, title = e.get("link"), clean(e.get("title"))
        t = e.get("published_parsed") or e.get("updated_parsed")
        if not link or not title or not t:
            continue
        if not ai_only and not AI_RE.search(f"{title} {clean(e.get('summary') or '', 600)}"):
            continue
        out.append({"url": link, "title": title, "source": label, "published": calendar.timegm(t),
                    "points": 0, "comments": 0, "discussion_url": None})
    return out


def collect(now):
    start = now - (BASE_DAYS + 1) * 86400
    jobs = [(q, s, min(s + 3 * 86400, now + 1)) for q in HN_QUERIES for s in range(start, now + 1, 3 * 86400)]
    rows = []
    with ThreadPoolExecutor(6) as ex:
        for res in ex.map(hn_hits, jobs):
            rows += res
    with ThreadPoolExecutor(8) as ex:
        for res in ex.map(feed_items, FEEDS):
            rows += res
    arts = {}
    for a in rows:
        if not (start <= a["published"] <= now + 3600):
            continue
        k = url_key(a["url"])
        cur = arts.get(k)
        if not cur:
            arts[k] = dict(a, domain=domain_of(a["url"]))
        else:
            cur["points"], cur["comments"] = max(cur["points"], a["points"]), max(cur["comments"], a["comments"])
            cur["published"] = min(cur["published"], a["published"])
            cur["discussion_url"] = cur["discussion_url"] or a["discussion_url"]
    return list(arts.values())


def ngrams(tokens, nmax=3):
    for n in range(1, nmax + 1):
        for i in range(len(tokens) - n + 1):
            g = tokens[i:i + n]
            if g[0] in STOP or g[-1] in STOP or g[0].replace(".", "").isdigit():
                continue
            if any(len(x) < 2 for x in g) or (n == 1 and len(g[0]) < 3):
                continue
            yield " ".join(g)


def grams(title):
    return set(ngrams(TOKEN_RE.findall(title.lower())))


def compile_patterns(patterns):
    return [re.compile(p[3:]) if p.startswith("CS:") else re.compile(p, re.I) for p in patterns]


def heat(a):
    if a["discussion_url"]:
        return math.log1p(a["points"] + 2 * a["comments"])
    return 3.5  # editorial feed post without HN discussion ~= a modest HN story


def surface(phrase, titles):
    rx = re.compile(r"(?<![\w])" + r"[\s\-_/]+".join(map(re.escape, phrase.split())) + r"(?![\w])", re.I)
    forms = Counter(m.group(0) for t in titles for m in [rx.search(t)] if m)
    return forms.most_common(1)[0][0] if forms else phrase


def build(corpus, now):
    hours = HOURS
    while True:
        w0 = now - hours * 3600
        arts = [a for a in corpus if a["published"] >= w0]
        if len(arts) >= 40 or hours >= 72:
            break
        hours *= 2
    for i, a in enumerate(arts):
        a["id"], a["g"] = i, grams(a["title"])
    base = [(a["title"], grams(a["title"])) for a in corpus if w0 - BASE_DAYS * 86400 <= a["published"] < w0]
    week = [a for a in corpus if w0 - 7 * 86400 <= a["published"] < w0]

    cands = []  # (label, kind, matcher)
    for label, aliases in ENTITIES:
        cands.append((label, "company", lambda t, g, al=set(aliases): bool(al & g)))
    for label, pats in TERMS:
        cands.append((label, "term", lambda t, g, ps=compile_patterns(pats): any(p.search(t) for p in ps)))
    gram_ids = defaultdict(set)
    for a in arts:
        for g in a["g"]:
            if " " in g and not all(w in GENERIC for w in g.split()):
                gram_ids[g].add(a["id"])
    for g, ids in gram_ids.items():
        if len(ids) >= 3:
            cands.append((g, "phrase", lambda t, gs, g=g: g in gs))

    topics = []
    for label, kind, match in cands:
        ids = {a["id"] for a in arts if match(a["title"], a["g"])}
        if not ids:
            continue
        b = sum(1 for t, g in base if match(t, g))
        surge = (len(ids) / (hours / 24) + 0.3) / (b / BASE_DAYS + 0.3)
        topics.append({"label": label, "kind": kind, "ids": ids, "baseline": b, "surge": surge})

    used, picked = set(), []
    while len(picked) < MAX_TOPICS:
        best, best_s = None, 0
        for t in topics:
            free = t["ids"] - used
            if not free:
                continue
            loud = max(arts[i]["points"] + arts[i]["comments"] for i in free)
            if len(free) < 2 and loud < 150:
                continue
            s = sum(heat(arts[i]) for i in free) * min(3.0, max(0.5, math.sqrt(t["surge"])))
            if s < 15 and loud < 300:
                continue
            if s > best_s:
                best, best_s = t, s
        if not best:
            break
        used |= best["ids"]
        topics.remove(best)
        picked.append(best)

    def link(a):
        return {k: a[k] for k in ("title", "url", "domain", "source", "points", "comments", "discussion_url")}

    titles = [a["title"] for a in arts]
    out = []
    for t in picked:
        members = sorted((arts[i] for i in t["ids"]), key=lambda a: -heat(a))
        if len(members) < PER_TOPIC:  # top up thin topics with the week's biggest related stories
            match = next(m for lbl, k, m in cands if lbl == t["label"] and k == t["kind"])
            members += sorted((a for a in week if match(a["title"], grams(a["title"]))), key=lambda a: -heat(a))
        out.append({"label": surface(t["label"], titles) if t["kind"] == "phrase" else t["label"],
                    "trending": t["baseline"] == 0 or t["surge"] >= 1.5,
                    "links": [link(a) for a in members[:PER_TOPIC]]})
    quick = sorted((a for a in arts if a["id"] not in used), key=lambda a: -heat(a))[:QUICK]
    return {"generated": now, "hours": hours, "posts": len(arts), "topics": out, "quick": [link(a) for a in quick]}


def main():
    now = int(time.time())
    corpus = collect(now)
    brief = build(corpus, now)
    if not brief["topics"]:
        sys.exit(f"no topics built from {len(corpus)} articles; keeping previous brief")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(brief, f, separators=(",", ":"))
    print(f"{len(corpus)} articles, {brief['posts']} in last {brief['hours']}h -> {len(brief['topics'])} topics")


if __name__ == "__main__":
    main()
