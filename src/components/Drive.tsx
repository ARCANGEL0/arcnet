"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { KEYS, ping, rig, st } from "@/lib/st";

export default function Drive() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    st.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lenis: Lenis | null = null;
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (!st.reduce) {
      lenis = new Lenis({ anchors: { offset: -72 }, lerp: 0.09 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      const els = [...document.querySelectorAll<HTMLElement>("[data-k]")];
      Object.assign(rig, KEYS[els[0].dataset.k!]);
      els.forEach((el, i) => {
        const key = el.dataset.k!;
        if (i > 0) {
          gsap.fromTo(rig, { ...KEYS[els[i - 1].dataset.k!] }, {
            ...KEYS[key],
            ease: "power2.inOut",
            immediateRender: false,
            scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: st.reduce ? true : 1.2 },
          });
        }
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (s) => {
            if (!s.isActive) return;
            st.k = key;
            document.documentElement.dataset.k = key;
            st.sect = key;
            ping();
          },
        });
      });
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => { st.prog = s.progress; ping(); } });
    });

    return () => { ctx.revert(); gsap.ticker.remove(tick); lenis?.destroy(); };
  }, []);
  return null;
}
