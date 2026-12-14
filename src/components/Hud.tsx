"use client";
import { useEffect, useState } from "react";
import Px from "./Px";
import { st, sub } from "@/lib/st";

const NAME: Record<string, string> = { hero: "Intro", services: "Services", process: "Process", work: "Selected work", reviews: "Reviews", contact: "Contact" };

export default function Hud() {
  const [time, setTime] = useState("--:--");
  const [n, setN] = useState(1);
  const [tot, setTot] = useState(12);
  const [k, setK] = useState("hero");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", hour: "2-digit", minute: "2-digit" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 10000);
    const off = sub(() => { setN(Math.round(st.f) + 1); setTot(st.bs.length); setK(st.k); });
    return () => { clearInterval(id); off(); };
  }, []);

  const c = `${String(n).padStart(2, "0")}/${String(tot).padStart(2, "0")}`;
  return (
    <div className="hud" aria-hidden="true">
      <div className="prog">
        <svg width="46" height="40" viewBox="0 0 54 48"><path d="M27 4 L50 44 L4 44 Z" fill="none" stroke="currentColor" strokeWidth="3.5" /></svg>
        <div><b>{c}</b><small>{NAME[k] ?? "Intro"}</small></div>
      </div>
      <div className="stat">
        <span className="logs"><Px n="down" />Logs</span>
        <span className="msg"><Px n="info" />{NAME[k] ?? "Intro"}<em>Porto {time}</em><em>{c}</em></span>
      </div>
    </div>
  );
}
