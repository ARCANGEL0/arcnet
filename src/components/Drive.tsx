"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { ping, st } from "@/lib/st";

type B = { id: string; s: number; e: number };

export default function Drive() {
  useEffect(() => {
    const html = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = matchMedia("(min-width: 901px)");
    st.reduce = reduce;
    let beats: B[] = [];
    let secs: { id: string; top: number }[] = [];
    let pin: { tr: HTMLElement; top: number; len: number; max: number } | null = null;

    const measure = () => {
      const vh = innerHeight;
      const y = scrollY;
      const usePin = wide.matches && !reduce;
      html.classList.toggle("hpin", usePin);
      const el = document.querySelector<HTMLElement>(".rv");
      const tr = document.querySelector<HTMLElement>(".rv-tr");
      pin = null;
      if (el && tr) {
        if (usePin) {
          tr.style.transform = "";
          const max = Math.max(0, tr.scrollWidth - innerWidth + 96);
          el.style.height = `${max + vh * 1.6}px`;
        } else {
          el.style.height = "";
          tr.style.transform = "";
        }
      }
      beats = [...document.querySelectorAll<HTMLElement>("[data-b]")].map((b) => {
        const r = b.getBoundingClientRect();
        const top = r.top + y;
        if (b.dataset.hold !== undefined && r.height > vh) return { id: b.dataset.b!, s: top + vh * 0.5, e: top + r.height - vh * 0.5 };
        const c = top + r.height / 2;
        return { id: b.dataset.b!, s: c, e: c };
      });
      if (beats[0]) beats[0].s = beats[0].e = Math.min(beats[0].s, vh / 2);
      st.bs = beats.map((b) => b.id);
      secs = [...document.querySelectorAll<HTMLElement>("[data-k]")].map((s) => ({ id: s.dataset.k!, top: s.getBoundingClientRect().top + y }));
      if (el && tr && usePin) {
        const r = el.getBoundingClientRect();
        pin = { tr, top: r.top + y, len: r.height - vh, max: Math.max(0, tr.scrollWidth - innerWidth + 96) };
      }
    };

    let lastK = "";
    let lastP = -1;
    const update = () => {
      const y = scrollY;
      const vh = innerHeight;
      const c = y + vh / 2;
      let f = 0;
      for (let i = 0; i < beats.length; i++) {
        const b = beats[i];
        const n = beats[i + 1];
        if (c <= b.e || !n) { f = i; break; }
        if (c < n.s) { f = i + (c - b.e) / (n.s - b.e); break; }
      }
      st.f = f;
      const bi = st.bs[Math.round(f)];
      if (bi && html.dataset.on !== bi) html.dataset.on = bi;
      if (pin) {
        const p = Math.min(1, Math.max(0, (y - pin.top - vh * 0.15) / Math.max(1, pin.len - vh * 0.3)));
        pin.tr.style.transform = `translate3d(${(-p * pin.max).toFixed(1)}px,0,0)`;
      }
      let k = secs[0]?.id ?? "hero";
      for (const s of secs) if (s.top <= y + vh * 0.45) k = s.id;
      const pr = Math.round((y / Math.max(1, html.scrollHeight - vh)) * 100);
      if (k !== lastK || pr !== lastP) {
        lastK = k;
        lastP = pr;
        st.k = k;
        st.prog = pr / 100;
        html.dataset.k = k;
        ping();
      }
    };

    const lenis = reduce ? null : new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    let raf = 0;
    const loop = (t: number) => { lenis?.raf(t); update(); raf = requestAnimationFrame(loop); };
    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#']");
      if (!a || !lenis) return;
      const id = a.getAttribute("href")!;
      const t = id === "#home" ? 0 : document.querySelector<HTMLElement>(id);
      if (t === null) return;
      e.preventDefault();
      lenis.scrollTo(t);
      history.replaceState(null, "", id);
    };
    let lw = innerWidth, lh = innerHeight;
    const re = () => { measure(); update(); };
    const onRs = () => {
      if (innerWidth === lw && Math.abs(innerHeight - lh) < 160) return;
      lw = innerWidth; lh = innerHeight;
      re();
    };
    measure();
    update();
    raf = requestAnimationFrame(loop);
    addEventListener("resize", onRs);
    document.addEventListener("click", onAnchor);
    document.fonts.ready.then(re);
    const t = setTimeout(re, 700);
    html.classList.add("js");
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      removeEventListener("resize", onRs);
      document.removeEventListener("click", onAnchor);
      lenis?.destroy();
    };
  }, []);
  return null;
}
