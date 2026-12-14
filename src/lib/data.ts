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

export type Svc = { id: string; t: string; d: string; stack: string; node: string; chip: string; ic: string; field: string; val: string; flag: string; x: number; y: number };

export const SERVICES: Svc[] = [
  {
    id: "app", t: "Web and mobile apps",
    d: "Web applications, dashboards and cross-platform mobile apps, from the first prototype to release.",
    stack: "React, Next.js, Flutter, React Native",
    node: "Client app", chip: "Interface", ic: "web", field: "Renders", val: "Next.js / Flutter", flag: "Responsive", x: 60, y: 150,
  },
  {
    id: "api", t: "APIs and backends",
    d: "REST APIs, authentication and the integrations your product depends on, behind a single gateway.",
    stack: "Node.js, Python, Go, Laravel, SQL",
    node: "Gateway", chip: "API", ic: "gate", field: "Routes", val: "/v1/*", flag: "Rate limits", x: 440, y: 540,
  },
  {
    id: "ai", t: "AI agents",
    d: "Language-model features and agents that work with your own tools and data, including custom MCP servers.",
    stack: "LLM APIs, MCP, Python",
    node: "Agent", chip: "Agent", ic: "bot", field: "Tools", val: "MCP server", flag: "Human review", x: 820, y: 170,
  },
  {
    id: "sec", t: "Security testing",
    d: "Penetration tests and code reviews for web applications, with a written report of each finding and how to fix it.",
    stack: "Web pentesting, OSINT, code review",
    node: "Audit", chip: "Security", ic: "shield", field: "Scope", val: "OWASP Top 10", flag: "Report", x: 1160, y: 560,
  },
];

export type Proj = { id: string; name: string; kind: string; d: string; tags: string[]; links: [string, string][] };

export const PROJECTS: Proj[] = [
  {
    id: "psx", name: "PSX Apartment", kind: "Personal site",
    d: "A PlayStation 1 style apartment from 2005 that you can walk through in the browser. It is where I try new ideas, and my side projects are placed around the rooms.",
    tags: ["Three.js", "WebGL", "Game design"],
    links: [["Open psx.arcangelo.net", "https://psx.arcangelo.net"]],
  },
  {
    id: "mitsu", name: "Mitsu", kind: "Open source",
    d: "An assistant for penetration testing. It connects language models to more than 165 security tools through its own MCP server and supports over 20 model providers.",
    tags: ["Python", "MCP", "LLM agents"],
    links: [["Source on GitHub", "https://github.com/ARCANGEL0/Mitsu"], ["Package on PyPI", "https://pypi.org/project/mitsu/"]],
  },
  {
    id: "arcx", name: "ArcX API", kind: "Infrastructure",
    d: "The API gateway behind my projects. Every service I run is routed and secured through it.",
    tags: ["API gateway", "Self-hosted"],
    links: [["Open api.arcangelo.net", "https://api.arcangelo.net"]],
  },
  {
    id: "deck", name: "Cyberdeck Shell", kind: "Open source",
    d: "A desktop shell for the Hyprland window manager, styled as a game HUD. It shows CPU, memory and battery levels, the weather forecast and a music player.",
    tags: ["TypeScript", "AGS", "Linux"],
    links: [["Source on GitHub", "https://github.com/ARCANGEL0/Cyberarch-Shell"]],
  },
];

export const REVIEWS: { q: string; who: string; role: string }[] = [];
