"use client";
import { useEffect, useState } from "react";
import Px from "./Px";
import { st, sub } from "@/lib/st";
import { useT } from "@/lib/lang";


export default function Hud() {
  const t = useT();
  const NAME: Record<string, string> = { hero: t.intro, services: t.nav.services, process: t.nav.process, work: t.workH, reviews: t.nav.reviews, contact: t.nav.contact };
  const [time, setTime] = useState("--:--");
  const [n, setN] = useState(1);
  const [tot, setTot] = useState(12);
  const [k, setK] = useState("hero");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 10000);
    const off = sub(() => { setN(Math.round(st.f) + 1); setTot(st.bs.length); setK(st.k); });
    const ft = document.getElementById("foot");
    const io = new IntersectionObserver(([e]) => document.documentElement.classList.toggle("end", e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    if (ft) io.observe(ft);
    return () => { clearInterval(id); off(); io.disconnect(); };
  }, []);

  const next = () => {
    const y = scrollY + 8;
    const to = [...document.querySelectorAll<HTMLElement>("main > section, .sv-b, #foot")].map((e) => e.getBoundingClientRect().top + scrollY).filter((v) => v > y).sort((a, b) => a - b)[0];
    window.scrollTo({ top: to ?? 0, behavior: "smooth" });
  };

  const c = `${String(n).padStart(2, "0")}/${String(tot).padStart(2, "0")}`;
  return (
    <div className="hud" aria-hidden="true">
      <div className="prog">
        <svg width="46" height="40" viewBox="0 0 54 48"><path d="M27 4 L50 44 L4 44 Z" fill="none" stroke="currentColor" strokeWidth="3.5" /></svg>
        <div><b>{c}</b><small>{NAME[k] ?? t.intro}</small></div>
      </div>
      <div className="stat">
        <button className="logs" type="button" tabIndex={-1} onClick={next}><Px n="down" />{t.scroll}</button>
        <span className="msg"><Px n="info" />{NAME[k] ?? t.intro}<em>{time}</em><em>{c}</em></span>
      </div>
    </div>
  );
}
