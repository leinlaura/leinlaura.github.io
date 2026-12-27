// ─── YOUR PROJECTS ────────────────────────────────────────────────────────────
// Fields:
//   title       — project name
//   slug        — URL-safe identifier, e.g. "glasgow-transit" (no spaces)
//   description — one line, shown on the index row
//   domain      — problem area tags, shown on the project page
//   tech        — tech stack tags, shown on the index row
//   link        — primary URL (GitHub, live demo, etc.)
//   image       — optional: drop a file in public/ and reference it, e.g. "/my-project.png"

export const PROJECTS = [
  {
    slug: "ctf-llm-bench",
    title: "offline ctf benchmark for open-weight llms",
    description: `20 picoCTF challenges, five open-weight models, one Docker sandbox with no network. DeepSeek's flash-tier model solved 80% autonomously — the uncomfortable part is what that implies.`,
    domain: ["security", "llm eval"],
    tech:   ["python", "docker", "openrouter"],
    link: "https://github.com/leinlaura/ctf-llm-bench",
  },
  {
    slug: "glasgow-transit-visualisation",
    title: "glasgow transit reachability",
    image: "/overview-departures-top-level.png",
    description: `Departures and 30-minute reachability across Glasgow's rail and subway network, mapped from GTFS feeds. The infrastructure is there; the legibility isn't.`,
    domain: ["transit", "open data"],
    tech:   ["fastapi", "gtfs", "maplibre"],
    link: "https://github.com/leinlaura/glasgow-transit-visualisation-and-reachability",
  },
  {
    slug: "language-switching-spa-eng",
    title: "predicting code-switching",
    image: "/overview-spanish-english.png",
    description: `When do bilingual speakers switch languages mid-conversation? Classifiers trained on 52k utterances from the Bangor Miami corpus.`,
    domain: ["sociolinguistics", "talkbank"],
    tech:   ["sklearn", "pandas"],
    link: "https://github.com/leinlaura/insights-miami-language-switching"
  },
  {
    slug: "simd",
    title: "scottish index of multiple deprivation",
    image: "/deprivation-overview.png",
    description: `Choropleth of all 6,976 SIMD-2020 data zones across 37 indicators. Quantile colouring, because deprivation data is skewed.`,
    domain: ["mapping", "open data"],
    tech:   ["fastapi", "react", "leaflet"],
    link: "https://github.com/leinlaura/simd",
  },
]
