// Every fact here is checked against D:/Interview_Prep/portfolio/BRIEF.md (verified 24 to 25 Dec 2026).
export const person = {
  name: "Fahad Fasalu Rahiman",
  role: "Full-stack AI engineer",
  city: "Dubai",
  line: "I build AI products, and the checks that prove they did what they said.",
  avail: "UAE resident · available now · open to remote",
  now: "Now: full-stack engineer at an AI companion startup. Evenings: the UAE Startup Map.",
  email: "fahadrahiman10@gmail.com",
  cv: "/Fahad_Fasalu_Rahiman_Resume.pdf",
  github: "https://github.com/fahad10inb",
  linkedin: "https://www.linkedin.com/in/fahad-rahiman",
};

export const impact = [
  { n: "636", l: "UAE startups on one map, each with its sources" },
  { n: "59%", l: "of an agent's success claims were false on Agent-Diff's Box suite (10 of 17)" },
  { n: "4,100+", l: "test functions on a production AI app" },
  { n: "83→100%", l: "stored facts reaching the prompt" },
];

export const projects = [
  {
    slug: "uae-startup-map", media: [["map.png", "The live map: every startup, filterable by emirate, zone and sector"], ["intelligence.png", "The intelligence page: hiring and funding, refreshed weekly"]], title: "UAE Startup Map", meta: "2026 · solo · live",
    summary: "A public map of every UAE startup I could find and check. The lights at the top of this page are it.",
    caso: [
      ["Context", "No public list of UAE startups said where its facts came from."],
      ["Approach", "Publish the rules, the gaps and the sources. Rules answer questions first; the model only picks a tool."],
      ["System", "Weekly pipeline over 40+ job boards, 117 checks before every deploy, a WCAG 2.2 AA test on 20 screens."],
      ["Outcome", "636 startups, 188 sourced funding rounds, Ask-the-map eval 32 of 32."],
    ],
    links: [["Live site", "https://uaestartupmap.com"]],
  },
  {
    slug: "corrobo", media: [["checker-result.png", "Did my agent lie? on a real run: the agent said booked, the booking tool returned HTTP 409. Verdict: contradicted"], ["judged.png", "How a claim is judged: fixed rules, the same verdict for the same input"]], title: "Corrobo", meta: "2026 · solo · published on PyPI",
    summary: "When an AI agent says done, Corrobo reads the real system to see whether it actually happened.",
    caso: [
      ["Context", "Agents and their tools report success when nothing happened: the say-do gap."],
      ["Approach", "Deterministic checks of a declared effect against real state. An LLM opinion is only ever a labelled guess."],
      ["System", "Python core, SQLite, Postgres and REST state sources, an MCP proxy, signed verdicts, LangChain and OpenAI Agents SDK adapters."],
      ["Outcome", "8 of 8 live checks matched the database. On Agent-Diff's Box suite, 10 of 17 success claims (59%) were false."],
    ],
    links: [["PyPI", "https://pypi.org/project/corrobo/"], ["Free checker", "https://fahad10inb.github.io/did-my-agent-lie/"]],
  },
  {
    slug: "ai-companion", media: [["system.png", "How a reply is built, simplified (stealth startup, no product shown)"], ["gate.png", "The release gate: 34 simulated users grade every change"]], title: "AI companion app", meta: "May 2026 to now · full-stack engineer at a stealth startup",
    summary: "Shipped a generative-AI companion end to end, then built the tests that keep it honest.",
    caso: [
      ["Context", "A companion has to remember the person and stay safe, and both fail quietly."],
      ["Approach", "Hybrid memory search, safety checks in code rather than prompt rules, simulated users as a release gate."],
      ["System", "Flutter app, FastAPI with 40+ endpoints and SSE, Supabase Postgres with pgvector, Gemini Live voice."],
      ["Outcome", "4,100+ test functions. Facts reaching the prompt 83% to 100%. 3.3 s median reply."],
    ],
    links: [],
  },
  {
    slug: "receptionai", media: [["demo-convo.png", "The live demo on a real conversation: lead captured, calendar checked, viewing booked"], ["landing.png", "The product page for Dubai real-estate brokerages, in English and Arabic"]], title: "ReceptionAI", meta: "2026 · solo · deployed",
    summary: "A WhatsApp receptionist for UAE real-estate agencies, with code that checks the model did what it said.",
    caso: [
      ["Context", "A model that says \"I've saved your details\" without saving them loses an agency real buyers."],
      ["Approach", "A deterministic net captures every lead the model skips; a permit gate means it never sees an unpermitted price."],
      ["System", "FastAPI, Gemini function calling, WhatsApp Cloud API, Supabase Postgres, multi-tenant, on Render."],
      ["Outcome", "362 tests. 103 of 103 clean replies on the English and Arabic hallucination eval."],
    ],
    links: [["Code", "https://github.com/fahad10inb/agent-platform"]],
  },
];

export const also = [
  { t: "Flipside", img: "flipside.png", d: "Change one moment in a classic cricket match and AI writes what happens next.", u: "https://flipsidecricket.vercel.app" },
  { t: "SyncTrek", img: "synctrek.png", d: "Multi-agent travel itineraries. 58 stars on GitHub.", u: "https://github.com/fahad10inb/SyncTrek" },
  { t: "FinSight", img: "finsight.png", d: "Market data and ML insights, built with a team of four.", u: "https://github.com/fahad10inb/Stock_prediction" },
];

export const oss = [
  { t: "StaysUp agentbus-cockpit #195", s: "open", d: "Text cuts that never split a flag or a skin-tone emoji. Grew out of my review of #101.", u: "https://github.com/StaysUp/agentbus-cockpit/pull/195" },
  { t: "dontbemichael #240", s: "merged", d: "Mail search no longer fails on an email with an unreadable date.", u: "https://github.com/agentvivekkumar/dontbemichael/pull/240" },
  { t: "Crawl4AI #2758", s: "issue", d: "Error pages were cached and later returned as success. Found while testing it on 100 sites.", u: "https://github.com/unclecode/crawl4ai/issues/2758" },
];

// Add the LinkedIn post URL to links when it is known: ["Watch on LinkedIn", "https://www.linkedin.com/..."]
export const talks = [
  { title: "The say-do gap in AI agents", event: "AI Tinkerers Dubai", date: "August 2026",
    desc: "Why an agent's \"done\" needs checking against the real system, and how I check it.", links: [["See the post on LinkedIn", "https://www.linkedin.com/posts/fahad-rahiman_aitinkerers-aitinkerersdubai-ugcPost-7492493484197842944-HAf3/"]] },
];

// Only what I can discuss in depth in an interview.
export const stack = [
  ["AI", "Gemini (incl. Live voice), function calling and agents, RAG with pgvector hybrid search, eval harnesses and LLM judges, MCP, LangChain and OpenAI Agents SDK adapters"],
  ["Backend", "Python, FastAPI, Node.js, PostgreSQL / Supabase, REST, WebSockets, SSE, WhatsApp Cloud API"],
  ["Frontend", "TypeScript, React, Astro, Flutter, Leaflet, three.js"],
  ["Reliability", "pytest, rubric-graded simulated users, browser and WCAG 2.2 accessibility tests, CI on GitHub Actions"],
  ["Shipping", "Vercel, Render, Supabase, GitHub Actions pipelines"],
];
