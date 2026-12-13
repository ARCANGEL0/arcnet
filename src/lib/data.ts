export const CONTACT = {
  email: "henry@arcangelo.net",
  telegram: "https://t.me/arcxlo",
  telegramLabel: "t.me/arcxlo",
  whatsapp: "https://wa.me/351927285125",
  phone: "+351 927 285 125",
  github: "https://github.com/ARCANGEL0",
  githubLabel: "github.com/ARCANGEL0",
};

export const SERVICES: [string, string, string][] = [
  ["web", "Websites and web apps", "Landing pages, dashboards and SaaS front ends in React, Next.js and TypeScript."],
  ["phone", "Mobile apps", "Cross-platform apps in Flutter and React Native, from prototype to store release."],
  ["bot", "AI agents and MCP servers", "LLM features, tool-using agents and automations that work with your existing systems."],
  ["server", "APIs and back ends", "REST APIs in Node.js, Python, Laravel or Go, with database design and Docker deploys."],
  ["shield", "Security reviews", "Recon and vulnerability assessment of your web app, with a clear report and fixes."],
  ["head", "IT and technical support", "Troubleshooting, setup and maintenance for teams that need things to just work."],
];

export const PROCESS: [string, string][] = [
  ["Brief", "A short call or a few emails to pin down the goal, the users and the deadline. You get a written scope and a fixed quote."],
  ["Build", "Weekly previews on a live link, so you see real progress instead of status updates."],
  ["Break", "Before launch I attack my own work: auth, inputs, secrets and dependencies, the way a pentester would."],
  ["Ship", "Deployment, hand-over notes and a support window after launch, so nothing is left half-finished."],
];

export const CHAPTERS: { tag: string; shape: string; title: string; body: string; stack: string[] }[] = [
  { tag: "Build", shape: "web", title: "I build products people actually use", body: "Websites, dashboards and mobile apps, designed and shipped end to end. Clean front ends on solid APIs, deployed and handed over properly.", stack: ["React", "Next.js", "TypeScript", "Flutter", "React Native", "Node.js", "Laravel"] },
  { tag: "Automate", shape: "bot", title: "I wire AI into real work", body: "LLM features, tool-using agents and MCP servers that connect models to your systems, so the AI does tasks instead of just chatting.", stack: ["LLM APIs", "MCP", "Agents", "Python", "Automation"] },
  { tag: "Break", shape: "shield", title: "Then I try to break it", body: "Offensive security is part of how I work. Recon, vulnerability research and hardening happen before launch, not after an incident.", stack: ["Pentesting", "OSINT", "Web security", "SIEM", "Red team"] },
  { tag: "Support", shape: "head", title: "And I stay when things go wrong", body: "Seven years of IT and technical support, including international accounts for global platforms. I explain problems clearly and fix them calmly.", stack: ["Incident triage", "Linux", "Docker", "Networking", "Customer support"] },
];

export const STACK: [string, string][] = [
  ["Front end", "React, Next.js, TypeScript, Flutter, React Native"],
  ["Back end", "Node.js, Python, Flask, Laravel, PHP, Go, Java"],
  ["AI", "LLM integration, agentic workflows, MCP servers"],
  ["Data", "SQL, MySQL, MongoDB, Firebase"],
  ["Ops", "Linux, Docker, Git, CI/CD"],
  ["Security", "Pentesting, OSINT, web security, SIEM"],
];

export const PROJECTS: { id: string; shape: string; name: string; kind: string; sub: string; body: string; rows: [string, string][]; tags: string[]; links: [string, string][] }[] = [
  {
    id: "mitsu", shape: "target", name: "Mitsu", kind: "Open source / Python",
    sub: "An AI pentest companion that runs an engagement from recon to post-exploitation",
    body: "Mitsu connects language models to a real red-team toolkit through its own MCP server. Give it an in-scope target and an objective and it enumerates hosts, researches vulnerabilities, validates findings and keeps going, on its own or with you approving each step. Session intel turns into an attack-surface map or a PDF report.",
    rows: [["Tools", "165+ across 17 categories"], ["Providers", "20+ incl. OpenAI, Anthropic, Ollama"], ["Modes", "Recon, Guided, AutoPwn"], ["Output", "PDF reports, attack maps"], ["Status", "Published on PyPI"]],
    tags: ["Python", "MCP", "LLM agents", "Red team", "OSINT"],
    links: [["GitHub", "https://github.com/ARCANGEL0/Mitsu"], ["PyPI", "https://pypi.org/project/mitsu/"]],
  },
  {
    id: "cyberdeck", shape: "term", name: "Cyberdeck Shell", kind: "Open source / Linux desktop",
    sub: "A complete game-style HUD for the Hyprland desktop, built on AGS v3 and Astal",
    body: "A full desktop interface for Arch Linux styled after a netrunner’s heads-up display. Every widget works: health bars read CPU, RAM, disk and battery, the minimap carries a seven-day forecast, the radio is a real music player and kill mode force-quits any window you click.",
    rows: [["Platform", "Arch Linux, Hyprland"], ["Built with", "AGS v3, Astal, Quickshell"], ["Widgets", "HUD, launcher, player, recorder"], ["Extras", "Layout editor, lockscreen"], ["Status", "Open source"]],
    tags: ["TypeScript", "AGS", "Quickshell", "Hyprland", "Linux"],
    links: [["GitHub", "https://github.com/ARCANGEL0/Cyberarch-Shell"]],
  },
  {
    id: "clients", shape: "box", name: "Client builds", kind: "Freelance / Upwork 2024",
    sub: "A year of shipping custom software for small businesses and founders",
    body: "Websites, mobile apps and dashboards built to each client’s brief, from the first wireframe to deployment and hand-over. REST APIs, database design, AI features and containerised deploys came with them.",
    rows: [["Web", "React, Next.js, TypeScript"], ["Mobile", "Flutter, React Native"], ["Back end", "REST APIs, Firebase, SQL"], ["AI", "LLM features, MCP servers"], ["Deploy", "Docker, Git, cloud"]],
    tags: ["Web", "Mobile", "Dashboards", "APIs", "AI"],
    links: [],
  },
];

export const JOBS: [string, string, string, string[]][] = [
  ["Technical Support Specialist", "Concentrix", "Aug 2024 – Jan 2027", [
    "Technical assistance for international accounts including Booking.com, Apple and TikTok",
    "Diagnosed user-reported issues and applied each service’s resolution procedures",
    "Managed cases through incident-management and internal support platforms",
  ]],
  ["Freelance Web Developer and Technical Support", "Upwork", "Jan 2024 – Dec 2024", [
    "Designed and built websites, mobile apps and dashboards with React, Next.js, TypeScript and Flutter",
    "Developed REST APIs, service integrations, AI applications and MCP servers",
    "Managed databases, containers and deployments with Docker, Git and cloud services",
  ]],
  ["B2B Technical Sales and Support", "Amatel Distribuidora", "Aug 2022 – Mar 2023", [
    "Advised business clients buying technology products and solutions",
    "Provided technical assistance and basic device maintenance",
  ]],
  ["IT Support Technician", "Rei do Trigo", "Dec 2019 – Feb 2022", [
    "Installed, configured and maintained computers, printers and network devices",
    "Ran the ordering platforms and kept online content up to date",
  ]],
];
export const SPANS: [number, number, boolean][] = [
  [2019.92, 2022.08, false], [2022.58, 2023.17, true], [2024, 2024.92, true], [2024.58, 2027, false],
];

export const CERTS: [string, string, string, string][] = [
  ["Security Monitoring and SIEM Fundamentals", "Hack The Box", "Nov 2026", "shield"],
  ["DevOps Foundations: CI/CD Professional Certificate", "PagerDuty", "Oct 2026", "server"],
  ["Generative AI Essentials", "IBM", "Jul 2026", "bot"],
  ["Penetration Testing Professional Certificate", "Cybrary", "Mar 2025", "shield"],
  ["Network Architecture and Web Security", "Udemy", "Dec 2021", "web"],
  ["Project Management and Agile Fundamentals", "Santander Open Academy", "", "badge"],
];
export const LANGS: [string, number, string][] = [["Portuguese", 5, "Native"], ["English", 4, "Fluent"], ["Spanish", 3, "Intermediate"]];

export const REVIEWS: [string, string, string, number][] = [];
