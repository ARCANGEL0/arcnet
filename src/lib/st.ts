type Fn = () => void;
const subs = new Set<Fn>();

export const st = {
  k: "hero",
  prog: 0,
  theme: "light" as "light" | "dark",
  reduce: false,
  mob: false,
};

export const sub = (f: Fn) => {
  subs.add(f);
  return () => { subs.delete(f); };
};

export const ping = () => subs.forEach((f) => f());
