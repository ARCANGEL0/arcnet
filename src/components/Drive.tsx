"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SERVICES } from "@/lib/data";
import { GRAPH } from "./Graph";
import { ping, st } from "@/lib/st";

type Cam = { cx: number; cy: number; s: number; rx: number; rz: number };

const STOPS: Cam[] = [
  { cx: 780, cy: 500, s: 0.6, rx: 52, rz: -20 },
  ...SERVICES.map((n, i) => ({ cx: n.x + GRAPH.W / 2, cy: n.y + GRAPH.H / 2, s: 1.08, rx: [24, 20, 22, 16][i], rz: [-8, -5, -7, -4][i] })),
  { cx: 760, cy: 520, s: 0.54, rx: 0, rz: 0 },
];

function services() {
  const stage = document.querySelector<HTMLElement>(".svc-stage");
  const gv = document.querySelector<HTMLElement>(".gv");
  const gb = document.querySelector<HTMLElement>(".gb");
  if (!stage || !gv || !gb) return;
  const lis = [...stage.querySelectorAll<HTMLElement>(".sl li")];
  const nds = [...gv.querySelectorAll<HTMLElement>(".nd")];
  const eds = [...gv.querySelectorAll<SVGPathElement>(".ge-l")];
  const cam: Cam = { ...STOPS[0] };
  const box = { w: 0, h: 0 };
  const measure = () => { box.w = gv.clientWidth; box.h = gv.clientHeight; };
  const write = () => {
    gb.style.transform = `translate3d(${box.w * 0.5}px,${box.h * 0.52}px,0) rotateX(${cam.rx}deg) rotateZ(${cam.rz}deg) scale(${cam.s}) translate(${-cam.cx}px,${-cam.cy}px)`;
  };
  measure();
  eds.forEach((e) => gsap.set(e, { strokeDasharray: 1, strokeDashoffset: 1 }));
  let last = -2;
  const mark = (p: number) => {
    const a = p < 0.14 ? -1 : p < 0.34 ? 0 : p < 0.54 ? 1 : p < 0.74 ? 2 : p < 0.94 ? 3 : 4;
    if (a === last) return;
    last = a;
    lis.forEach((li, i) => { li.classList.toggle("on", i === a); li.classList.toggle("done", i < a); });
    nds.forEach((nd, i) => { nd.classList.toggle("on", i === a); nd.classList.toggle("done", i < a); });
  };
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".svc-track", start: "top top", end: "bottom bottom", scrub: true,
      onRefreshInit: () => { measure(); write(); },
      onUpdate: (s) => mark(s.progress),
    },
    onUpdate: write,
  });
  tl.to({}, { duration: 0.08 });
  STOPS.slice(1).forEach((s, i) => {
    tl.to(cam, { ...s, duration: 0.12, ease: "power2.inOut" });
    tl.to(eds[i], { strokeDashoffset: 0, duration: 0.12 }, "<");
    if (i < STOPS.length - 2) tl.to({}, { duration: 0.08 });
  });
  write();
  mark(0);
}

function hero(big: boolean) {
  const t = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to(".big-a span", { xPercent: big ? -18 : -10, ease: "none", scrollTrigger: t });
  gsap.to(".s1 .strip-in", { xPercent: -22, ease: "none", scrollTrigger: t });
  gsap.to(".s2 .strip-in", { xPercent: 16, ease: "none", scrollTrigger: t });
  gsap.to(".s3 .strip-in", { xPercent: -14, ease: "none", scrollTrigger: t });
  if (big) gsap.to(".cons", { rotate: -6, scale: 1.08, ease: "none", scrollTrigger: t });
}

function work() {
  document.querySelectorAll<HTMLElement>(".pj").forEach((el) => {
    const flip = el.classList.contains("alt");
    gsap.fromTo(el.querySelector(".pj-in"), { xPercent: flip ? 7 : -7 }, { xPercent: flip ? -7 : 7, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
  });
  gsap.fromTo(".big-b span", { xPercent: 8 }, { xPercent: -12, ease: "none", scrollTrigger: { trigger: ".ct", start: "top bottom", end: "bottom bottom", scrub: true } });
}

function intro() {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.from(".xg", { opacity: 0, duration: 1.2, ease: "power1.out" })
    .from(".cons", { opacity: 0, duration: 1.4, ease: "power2.out" }, 0)
    .from(".h1 .ln > span", { yPercent: 110, duration: 1.1, stagger: 0.09, ease: "expo.out" }, 0.15)
    .from(".big-a", { opacity: 0, duration: 1.6, ease: "power1.out" }, 0.2)
    .from(".strip", { clipPath: "inset(0 100% 0 0)", duration: 1.2, stagger: 0.12, ease: "power4.inOut" }, 0.3)
    .from(".vt, .hero-l", { opacity: 0, y: 14, duration: 0.8, stagger: 0.08 }, 0.6)
    .from(".hnode", { opacity: 0, y: 18, duration: 0.8, ease: "back.out(1.4)" }, 0.85);
  return tl;
}

export default function Drive() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    st.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;

    let lenis: Lenis | null = null;
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (!st.reduce) {
      lenis = new Lenis({ anchors: { offset: -64 }, lerp: 0.1 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      root.classList.add("pin");
      services();
      hero(true);
      work();
      intro();
      return () => root.classList.remove("pin");
    });
    mm.add("(max-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      hero(false);
      work();
      intro();
    });

    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>("[data-k]").forEach((el) => {
        ScrollTrigger.create({
          trigger: el, start: "top 50%", end: "bottom 50%",
          onToggle: (s) => {
            if (!s.isActive) return;
            st.k = el.dataset.k!;
            root.dataset.k = st.k;
            ping();
          },
        });
      });
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => { st.prog = s.progress; ping(); } });
    });

    const fr = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(fr);
    return () => { mm.revert(); ctx.revert(); gsap.ticker.remove(tick); lenis?.destroy(); };
  }, []);
  return null;
}
