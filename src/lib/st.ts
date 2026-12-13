export type Side = "l" | "r" | "c";

export const st = {
  shape: "dust",
  side: "r" as Side,
  cam: "hero",
  prog: 0,
  sect: "home",
  ch: -1,
  dial: 0.5,
  theme: "light" as "light" | "dark",
  reduce: false,
  mob: false,
  y: 0,
  go: (y: number) => scrollTo({ top: y, behavior: "smooth" }),
};

const subs = new Set<() => void>();
export const sub = (f: () => void) => {
  subs.add(f);
  return () => { subs.delete(f); };
};
export const ping = () => subs.forEach((f) => f());

export const SECTS: [string, string][] = [["home", "Home"], ["story", "What I do"], ["work", "Projects"], ["xp", "Experience"], ["certs", "Credentials"], ["contact", "Contact"]];

export const CAMS: Record<string, { pos: [number, number, number]; look: [number, number, number] }> = {
  hero: { pos: [0, 5.5, 12], look: [0, -1, -14] },
  story: { pos: [0, 3, 10], look: [0, 0.5, -4] },
  work: { pos: [-2, 2.2, 9], look: [0, 0, -6] },
  xp: { pos: [2, 4.2, 11], look: [0, -0.5, -8] },
  certs: { pos: [-1, 6, 12], look: [0, -1, -10] },
  out: { pos: [0, 9, 14], look: [0, -2, -20] },
};

export const POSE: Record<string, { z: number; tx: number; tz: number; s: number }> = {
  home: { z: -12, tx: -1.02, tz: 0.12, s: 0.92 },
  story: { z: -13, tx: -0.42, tz: -0.06, s: 0.84 },
  work: { z: -12, tx: -1.12, tz: -0.14, s: 0.92 },
  xp: { z: -12, tx: -1.2, tz: 0.08, s: 0.94 },
  certs: { z: -13, tx: -0.6, tz: 0.1, s: 0.86 },
  contact: { z: -13.5, tx: -0.24, tz: 0, s: 0.84 },
};
