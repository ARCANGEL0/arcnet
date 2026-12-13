"use client";
import { useEffect, useState } from "react";
import Px from "./Px";
import { st, sub } from "@/lib/st";

const MSG: Record<string, string> = { hero: "Ready.", services: "Viewing services.", work: "Viewing projects.", reviews: "Viewing reviews.", contact: "Say hello." };

export default function Hud() {
  const [time, setTime] = useState("--:--");
  const [prog, setProg] = useState(0);
  const [k, setK] = useState("hero");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", hour: "2-digit", minute: "2-digit" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 10000);
    const off = sub(() => { setProg(st.prog); setK(st.k); });
    return () => { clearInterval(id); off(); };
  }, []);

  const pct = String(Math.round(prog * 100)).padStart(3, "0");
  return (
    <div className="hud" aria-hidden="true">
      <i className="cn c1" /><i className="cn c2" /><i className="cn c3" /><i className="cn c4" />
      <div className="prog"><i style={{ transform: `scaleY(${prog})` }} /></div>
      <div className="stat">
        <span className="logs"><Px n="down" />Logs</span>
        <span className="msg"><Px n="info" />{MSG[k] ?? "Ready."}<em>Porto {time}</em><em>{pct}%</em></span>
      </div>
    </div>
  );
}
