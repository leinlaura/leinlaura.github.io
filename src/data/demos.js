// ─── INTERACTIVE DEMOS ────────────────────────────────────────────────────────
// To add one:
//   1. Drop a self-contained HTML file into public/ (all JS/CSS inline, no backend)
//   2. Add an entry here pointing at it
// Fields:
//   slug  — URL-safe id, becomes /demo/<slug>
//   title — shown in the lab index
//   src   — path under public/
//   desc  — one line for the index row
//   tech  — tag list
//   project — optional: slug of the related project write-up
//   href  — optional: link to a site route instead of /demo/<slug>

export const DEMOS = [
  {
    slug: "ai-today",
    title: "today in ai — daily brief",
    href: "/ai",
    desc: "What AI engineers need to know today: hot topics from Hacker News and AI blogs, with the most-discussed links. Rebuilt every 3 hours.",
    tech: ["python", "github actions"],
  },
  {
    slug: "flappy-bird",
    title: "flappy bird — q-learning agent",
    src: "/flappy-bird.html",
    desc: "Play it yourself, or watch a tabular Q-learning agent play. Train mode shows the Q-table forming live.",
    tech: ["canvas", "q-learning"],
  },
  {
    slug: "code-switch-viewer",
    title: "bangor miami corpus — code-switch viewer",
    src: "/code-switching-visualisation.html",
    desc: "Step through naturalistic Spanish–English conversations token by token, coloured by language. Data: Bangor Miami corpus (TalkBank, GPL-3.0).",
    tech: ["html", "vanilla js"],
    project: "language-switching-spa-eng",
  },
]
