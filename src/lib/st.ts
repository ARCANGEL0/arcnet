export const st = {
  k: "hero",
  sect: "home",
  prog: 0,
  theme: "light" as "light" | "dark",
  reduce: false,
  mob: false,
};

const subs = new Set<() => void>();
export const sub = (f: () => void) => {
  subs.add(f);
  return () => { subs.delete(f); };
};
export const ping = () => subs.forEach((f) => f());

export type Rig = { x: number; y: number; z: number; s: number; rx: number; ry: number; ex: number; ring: number; spin: number };
export const rig: Rig = { x: 2.6, y: 0, z: 0, s: 1, rx: 0.2, ry: 0, ex: 0, ring: 0, spin: 1 };

const r = (x: number, y: number, z: number, s: number, rx: number, ry: number, ex: number, ring: number, spin = 1): Rig => ({ x, y, z, s, rx, ry, ex, ring, spin });

export const KEYS: Record<string, Rig> = {
  hero: r(2.7, 0, 0, 1, 0.2, 0, 0, 0, 1),
  services: r(-3.9, -2.1, -1, 0.62, 0.9, 2.2, 0.55, 1, 0.6),
  work: r(3.3, 2.15, 0, 0.32, -0.4, 4.6, 0.7, 0.4, 0.4),
  reviews: r(-4.2, -2.2, -1, 0.55, 1.4, 6.6, 0.25, 1, 0.8),
  contact: r(2.8, 0, -1, 1.05, 0.1, 8.8, 0, 0, 1.4),
};

export const TOASTS: Record<string, [string, string]> = {
  services: ["Capabilities", "4 disciplines loaded"],
  work: ["Archive", "4 projects unlocked"],
  reviews: ["Transmissions", "Client field reports"],
  contact: ["Channel open", "Email reaches me directly"],
};
