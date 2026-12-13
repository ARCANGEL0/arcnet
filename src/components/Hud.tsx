"use client";
import { useEffect, useState } from "react";
import Px from "./Px";
import { SECTS, st, sub } from "@/lib/st";

const NAMES = Object.fromEntries(SECTS);
const NUMS = Object.fromEntries(SECTS.map(([k], i) => [k, String(i + 1).padStart(2, "0")]));

export default function Hud() {
  const [time, setTime] = useState("--:--:--");
  const [prog, setProg] = useState(0);
  const [sect, setSect] = useState("home");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    const off = sub(() => { setProg(st.prog); setSect(st.sect); });
    return () => { clearInterval(id); off(); };
  }, []);

  const pct = Math.round(prog * 100);
  const msg = sect === "home" ? "Ready." : `Viewing ${NUMS[sect]} ${NAMES[sect]}.`;

  return (
    <div className="hud" aria-hidden="true">
      <i className="cn c1" /><i className="cn c2" /><i className="cn c3" /><i className="cn c4" />
      <div className="hud-l">
        <span>Porto, PT</span>
        <span>41.15°N 8.61°W</span>
        <span>{time} local</span>
      </div>
      <div className="hud-r">
        <span>{NUMS[sect]} / {NAMES[sect] ?? ""}</span>
        <div className="bar"><div style={{ height: `${pct}%` }} /></div>
        <span>{String(pct).padStart(3, "0")}%</span>
      </div>
      <div className="stat">
        <span className="logs"><Px n="down" />Logs</span>
        <span className="msg"><Px n="info" />{msg}<em>Porto {time}</em><em>{String(pct).padStart(3, "0")}%</em></span>
      </div>
    </div>
  );
}
