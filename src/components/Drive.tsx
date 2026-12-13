"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { CHAPTERS } from "@/lib/data";
import { ping, SECTS, st, type Side } from "@/lib/st";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const IDX = Object.fromEntries(SECTS.map(([k], i) => [k, i]));

export default function Drive() {
  useEffect(() => {
    st.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let els = [...document.querySelectorAll<HTMLElement>("[data-shape]")];

    const read = () => {
      const vh = innerHeight, mid = vh * 0.5;
      let cur = els[0];
      for (const el of els) if (el.getBoundingClientRect().top <= mid) cur = el;
      if (!cur) return;
      let shape = cur.dataset.shape!;
      let frac = cur.dataset.sub ? Number(cur.dataset.sub) : 0.5;
      st.ch = -1;
      if (cur.dataset.story !== undefined) {
        const r = cur.getBoundingClientRect();
        const q = clamp(-r.top / (r.height - vh));
        st.ch = Math.min(CHAPTERS.length - 1, Math.floor(q * CHAPTERS.length));
        shape = CHAPTERS[st.ch].shape;
        frac = (st.ch + 0.5) / CHAPTERS.length;
      }
      st.shape = shape;
      st.side = (cur.dataset.side as Side) || "r";
      document.documentElement.dataset.side = st.side;
      st.cam = cur.dataset.cam || "hero";
      st.sect = cur.dataset.sect || st.sect;
      st.dial = (IDX[st.sect] ?? 0) + frac;
      st.y = scrollY;
      const tot = document.documentElement.scrollHeight - vh;
      st.prog = tot > 0 ? clamp(scrollY / tot) : 0;
      ping();
    };

    let lenis: Lenis | null = null;
    if (!st.reduce) {
      lenis = new Lenis({ autoRaf: true, anchors: { offset: -64 }, lerp: 0.1 });
      lenis.on("scroll", read);
      const l = lenis;
      st.go = (y) => l.scrollTo(y, { duration: 1.1 });
    }
    const onResize = () => { els = [...document.querySelectorAll<HTMLElement>("[data-shape]")]; read(); };
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", onResize);
    read();
    return () => { lenis?.destroy(); removeEventListener("scroll", read); removeEventListener("resize", onResize); };
  }, []);
  return null;
}
