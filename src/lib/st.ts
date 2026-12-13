export type Side = "l" | "r" | "c";

export const st = {
  shape: "dust",
  side: "r" as Side,
  cam: "hero",
  prog: 0,
  sect: "home",
  ch: -1,
  theme: "light" as "light" | "dark",
  reduce: false,
  mob: false,
  y: 0,
};

const subs = new Set<() => void>();
export const sub = (f: () => void) => {
  subs.add(f);
  return () => { subs.delete(f); };
};
export const ping = () => subs.forEach((f) => f());

export const CAMS: Record<string, { pos: [number, number, number]; look: [number, number, number] }> = {
  hero: { pos: [0, 6.2, 13], look: [0, 0.2, -12] },
  story: { pos: [0, 2.6, 10], look: [0, 1.4, -1] },
  work: { pos: [-1.5, 3.4, 10.5], look: [0, 1, -3] },
  xp: { pos: [1.5, 4.5, 11.5], look: [0, 0.6, -6] },
  out: { pos: [0, 9, 15], look: [0, 0, -22] },
};
