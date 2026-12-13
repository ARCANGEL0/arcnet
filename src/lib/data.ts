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

export const SERVICES: { ic: string; t: string; d: string; tags: string[] }[] = [
  { ic: "web", t: "Web apps", d: "Sites, dashboards and SaaS front ends that load fast and stay easy to change.", tags: ["React", "Next.js", "TypeScript"] },
  { ic: "phone", t: "Mobile apps", d: "Cross-platform apps from first prototype to store release.", tags: ["Flutter", "React Native"] },
  { ic: "bot", t: "AI agents", d: "LLM features, tool-using agents and MCP servers wired into the systems you already run.", tags: ["LLMs", "MCP", "Python"] },
  { ic: "shield", t: "Security testing", d: "Recon, vulnerability research and hardening before launch, with a report you can act on.", tags: ["Pentesting", "OSINT", "Web"] },
];

export type Proj = { id: string; ic: string; name: string; kind: string; line: string; body: string; tags: string[]; links: [string, string][]; wide?: boolean };

export const PROJECTS: Proj[] = [
  {
    id: "psx", ic: "house", name: "PSX Apartment", kind: "Playground", wide: true,
    line: "A PS1-style apartment, stuck in 2005, that you can walk around.",
    body: "My playground and showcase. Wobbly polygons, low-res textures and a CRT glow, with my side projects tucked into the rooms.",
    tags: ["3D web", "Retro", "Experiments"],
    links: [["Visit psx.arcangelo.net", "https://psx.arcangelo.net"]],
  },
  {
    id: "mitsu", ic: "target", name: "Mitsu", kind: "Open source",
    line: "An AI pentest companion that runs an engagement from recon to report.",
    body: "Plugs language models into a red-team toolkit of 165+ tools through its own MCP server, with 20+ model providers to choose from.",
    tags: ["Python", "MCP", "LLM agents"],
    links: [["GitHub", "https://github.com/ARCANGEL0/Mitsu"], ["PyPI", "https://pypi.org/project/mitsu/"]],
  },
  {
    id: "arcx", ic: "gate", name: "ArcX API", kind: "Infrastructure",
    line: "My own API gateway, the single front door to the services behind my projects.",
    body: "One place to route, secure and watch every endpoint I ship, running at api.arcangelo.net.",
    tags: ["API gateway", "Self-hosted"],
    links: [["Visit api.arcangelo.net", "https://api.arcangelo.net"]],
  },
  {
    id: "deck", ic: "term", name: "Cyberdeck Shell", kind: "Open source",
    line: "A netrunner HUD that works as a real desktop for Hyprland.",
    body: "Health bars read your CPU, RAM and battery, the minimap carries the forecast and the radio is a real music player.",
    tags: ["TypeScript", "AGS", "Linux"],
    links: [["GitHub", "https://github.com/ARCANGEL0/Cyberarch-Shell"]],
  },
];

export const STACK = ["React", "Next.js", "TypeScript", "Node.js", "Python", "Flutter", "React Native", "Laravel", "Go", "Three.js", "Docker", "Linux", "MCP", "LLM APIs", "SQL", "Firebase"];

export const REVIEWS: { q: string; who: string; role: string }[] = [];

export const SAMPLE_REVIEWS = 6;
