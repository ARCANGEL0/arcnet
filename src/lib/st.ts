type Fn = () => void;
const subs = new Set<Fn>();

export const st = {
  k: "hero",
  prog: 0,
  f: 0,
  bs: ["hero"] as string[],
  theme: "light" as "light" | "dark",
  reduce: false,
  mob: false,
  go: ((y: number) => { scrollTo(0, y); }) as (y: number) => void,
};

export const sub = (f: Fn) => {
  subs.add(f);
  return () => { subs.delete(f); };
};

export const ping = () => subs.forEach((f) => f());

export const cv = { on: 0, a: [] as number[][], n: [] as number[][] };
