export const CONTACT = {
  email: "henry@arcangelo.net",
  telegram: "https://t.me/arcxlo",
  telegramLabel: "t.me/arcxlo",
  whatsapp: "https://wa.me/351927285125",
  phone: "+351 927 285 125",
  github: "https://github.com/ARCANGEL0",
  githubLabel: "github.com/ARCANGEL0",
  terminal: "https://terminal.arcangelo.net",
};

export type Svc = { id: string; code: string; t: string; d: string; get: string[]; stack: string };

export const SERVICES: Svc[] = [
  {
    id: "web", code: "s0", t: "Websites",
    d: "Company sites, landing pages and portfolios that load fast and are easy for you to update.",
    get: ["Design and build", "CMS you can edit", "Hosting and domain setup"],
    stack: "Next.js, React, Three.js",
  },
  {
    id: "app", code: "s1", t: "Web and mobile apps",
    d: "Dashboards, client portals, booking systems and mobile apps, from the first prototype to the store release.",
    get: ["Accounts and payments", "Admin panel", "iOS and Android builds"],
    stack: "React, Flutter, React Native",
  },
  {
    id: "api", code: "s2", t: "APIs and AI features",
    d: "Backends, integrations with the tools you already use, and AI assistants that work with your own data.",
    get: ["REST APIs", "Third-party integrations", "LLM agents and MCP servers"],
    stack: "Node.js, Python, Go, SQL",
  },
  {
    id: "sec", code: "s3", t: "Security testing",
    d: "A penetration test of your web app before launch or after a big change, with a written report of what I found and how to fix it.",
    get: ["Web app pentest", "Code review", "Fix verification"],
    stack: "OWASP Top 10, OSINT, code review",
  },
];

export const STEPS = [
  { t: "First call", d: "We go through what you need, who will use it and when it has to be ready." },
  { t: "Proposal", d: "You get a written scope with the price and the timeline before any work starts." },
  { t: "Build", d: "You see working previews along the way, so changes happen early and cost less." },
  { t: "Launch", d: "I deploy it, test it for security issues and hand over the code and all the accounts." },
];

export type Proj = { id: string; name: string; kind: string; d: string; tags: string[]; img?: string; dom?: string; links: [string, string][] };

export const PROJECTS: Proj[] = [
  {
    id: "onion", name: "OnionChat", kind: "Android app", img: "w/onion.webp",
    d: "Private chat for Android. The phone that opens a room hosts it as a Tor hidden service, so no company server sits in the middle. People join by scanning a QR code.",
    tags: ["Flutter", "Tor", "Dart"],
    links: [["GitHub", "https://github.com/ARCANGEL0/OnionChat"]],
  },
  {
    id: "psx", name: "PSX Apartment", kind: "3D website", img: "w/psx.webp",
    d: "A PlayStation 1 style apartment you can walk through in the browser. Real-time 3D that runs on a phone.",
    tags: ["Three.js", "WebGL"],
    links: [["Visit site", "https://psx.arcangelo.net"]],
  },
  {
    id: "mitsu", name: "Mitsu", kind: "AI tool", img: "w/mitsu.webp",
    d: "A security assistant that connects language models to more than 165 tools through its own MCP server. Works with over 20 model providers.",
    tags: ["Python", "MCP", "LLM agents"],
    links: [["GitHub", "https://github.com/ARCANGEL0/Mitsu"], ["PyPI", "https://pypi.org/project/mitsu/"]],
  },
  {
    id: "arcx", name: "ArcX API", kind: "API platform", img: "w/arcx.webp",
    d: "An API gateway with keys and rate limits, and a public catalog of more than 150 endpoints for AI, media, search and more. Each one comes with a request you can copy and run.",
    tags: ["Node.js", "Gateway"],
    links: [["Visit API", "https://api.arcangelo.net"]],
  },
  {
    id: "xp", name: "Windows XP JS Pack Edition 2001", kind: "Web desktop", img: "w/xp.webp",
    d: "Windows XP rebuilt in the browser: desktop, start menu, taskbar and classic games running in their own windows.",
    tags: ["JavaScript", "Browser OS"],
    links: [["Visit site", "https://xp.arcangelo.net"]],
  },
  {
    id: "arcos", name: "ARC/OS", kind: "Web terminal", img: "w/arcos.webp",
    d: "A green phosphor CRT terminal that runs a working Unix-style shell in the browser, with programs, a radio, system stats and a calendar.",
    tags: ["Unix shell", "CRT"],
    links: [["Open terminal", "https://terminal.arcangelo.net"]],
  },
  {
    id: "deck", name: "Cyberdeck Shell", kind: "Desktop UI", img: "w/deck.webp",
    d: "A Linux desktop interface styled as a game HUD, with system stats, weather, a music player and a theme wheel.",
    tags: ["TypeScript", "Hyprland"],
    links: [["GitHub", "https://github.com/ARCANGEL0/Cyberarch-Shell"]],
  },
];

export type Rev = { q: string; who: string; role: string };

export const REVIEWS: Rev[] = [];

export const SAMPLES: Rev[] = [
  { q: "Client quote goes here. Two or three sentences about the project and how it went.", who: "Client name", role: "Role, Company" },
  { q: "Client quote goes here. Ask for what changed after launch: more bookings, fewer support emails, a faster site.", who: "Client name", role: "Role, Company" },
  { q: "Client quote goes here. Short quotes read better than long ones.", who: "Client name", role: "Role, Company" },
  { q: "Client quote goes here. Mention the type of project so visitors can find one like theirs.", who: "Client name", role: "Role, Company" },
  { q: "Client quote goes here. A link to the finished site makes it easy to check.", who: "Client name", role: "Role, Company" },
];
