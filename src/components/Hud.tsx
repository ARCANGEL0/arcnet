"use client";
import { useEffect, useState } from "react";
import { st, sub } from "@/lib/st";

const NAMES: Record<string, string> = { home: "Home", story: "What I do", work: "Projects", xp: "Experience", certs: "Credentials", contact: "Contact" };

export default function Hud() {
  const [time, setTime] = useState("--:--:--");
  const [prog, setProg] = useState(0);
  const [sect, setSect] = useState("home");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    const off = sub(() => { setProg(st.prog); setSect(st.sect); });
    return () => { clearInterval(id); off(); };
  }, []);

  const pct = Math.round(prog * 100);
  const ticks = Array.from({ length: 41 }, (_, i) => i);

  return (
    <div className="hud" aria-hidden="true">
      <i className="cn tl" /><i className="cn tr" /><i className="cn bl" /><i className="cn br" />
      <div className="hud-l">
        <span>Alicante, ES</span>
        <span>38.34°N 0.48°W</span>
        <span>{time} CET</span>
      </div>
      <div className="ruler">
        <div className="rt" style={{ transform: `translateX(${-prog * 50}%)` }}>
          {ticks.map((i) => <b key={i} className={i % 5 === 0 ? "big" : undefined}>{i % 5 === 0 ? <em>{String(i / 5).padStart(2, "0")}</em> : null}</b>)}
        </div>
        <div className="rm"><span>▲</span>{NAMES[sect] ?? ""}</div>
      </div>
      <div className="hud-r">
        <span>Scroll {String(pct).padStart(3, "0")}%</span>
        <div className="bar"><div style={{ width: `${pct}%` }} /></div>
      </div>
    </div>
  );
}
