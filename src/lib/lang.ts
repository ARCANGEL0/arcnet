import { useSyncExternalStore } from "react";
import { D, LANGS, type Lang } from "./i18n";

const subs = new Set<() => void>();

const pick = (): Lang => {
  if (typeof window === "undefined") return "en";
  try {
    const s = localStorage.getItem("arc-lang") as Lang | null;
    if (s && LANGS.includes(s)) return s;
  } catch {}
  const n = (navigator.language || "en").slice(0, 2).toLowerCase() as Lang;
  return LANGS.includes(n) ? n : "en";
};

let cur: Lang = pick();
if (typeof document !== "undefined") document.documentElement.lang = cur;

export const setLang = (l: Lang) => {
  cur = l;
  document.documentElement.lang = l;
  try { localStorage.setItem("arc-lang", l); } catch {}
  subs.forEach((f) => f());
};

const on = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export const useLang = () => useSyncExternalStore(on, () => cur, () => "en" as Lang);
export const useT = () => D[useLang()];
