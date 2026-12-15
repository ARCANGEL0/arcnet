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

export type Svc = { id: string; code: string; stack: string };

export const SERVICES: Svc[] = [
  { id: "web", code: "s0", stack: "WordPress, ASP.NET, Next.js, Laravel" },
  { id: "app", code: "s1", stack: "SQL Server, PostgreSQL, .NET, Flutter" },
  { id: "ai", code: "s2", stack: "Python, Node.js, MCP, LLM APIs" },
  { id: "sec", code: "s3", stack: "Linux, Windows Server, Docker, Nginx, SIEM" },
];

export type Proj = { id: string; name: string; tags: string[]; img?: string; dom?: string; links: [string, string][] };

export const PROJECTS: Proj[] = [
  {
    id: "onion", name: "OnionChat", img: "w/onion.webp",
    tags: ["Flutter", "Tor", "Dart"],
    links: [["gh", "https://github.com/ARCANGEL0/OnionChat"]],
  },
  {
    id: "psx", name: "PSX Apartment", img: "w/psx.webp",
    tags: ["Three.js", "WebGL"],
    links: [["site", "https://psx.arcangelo.net"]],
  },
  {
    id: "mitsu", name: "Mitsu", img: "w/mitsu.webp",
    tags: ["Python", "MCP", "LLM agents"],
    links: [["gh", "https://github.com/ARCANGEL0/Mitsu"], ["pypi", "https://pypi.org/project/mitsu/"]],
  },
  {
    id: "arcx", name: "ArcX API", img: "w/arcx.webp",
    tags: ["Node.js", "Gateway"],
    links: [["api", "https://api.arcangelo.net"]],
  },
  {
    id: "xp", name: "Windows XP JS Pack Edition 2001", img: "w/xp.webp",
    tags: ["JavaScript", "Browser OS"],
    links: [["site", "https://xp.arcangelo.net"]],
  },
  {
    id: "arcos", name: "ARC/OS", img: "w/arcos.webp",
    tags: ["Unix shell", "CRT"],
    links: [["term", "https://terminal.arcangelo.net"]],
  },
  {
    id: "deck", name: "Cyberdeck Shell", img: "w/deck.webp",
    tags: ["TypeScript", "Hyprland"],
    links: [["gh", "https://github.com/ARCANGEL0/Cyberarch-Shell"]],
  },
];

export type Rev = { q: string; who: string; role: string };

export const REVIEWS: Rev[] = [];
