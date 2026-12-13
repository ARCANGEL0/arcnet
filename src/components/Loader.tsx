"use client";
import { useEffect, useState } from "react";

export default function Loader() {
  const [p, setP] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now(), min = reduce ? 0 : 1400;
    let fonts = false, raf = 0;
    document.fonts?.ready.then(() => { fonts = true; });
    const tick = () => {
      const v = Math.min(fonts ? 1 : 0.92, (performance.now() - t0) / Math.max(1, min));
      setP(v);
      if (v >= 1) { setTimeout(() => setDone(true), reduce ? 0 : 200); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const n = Math.round(p * 100);
  return (
    <div className={`loader${done ? " done" : ""}`} aria-hidden="true">
      <div className="ld">
        <span>Henrique Arcangelo</span>
        <b>{String(n).padStart(3, "0")}</b>
        <div className="ldb"><div style={{ width: `${n}%` }} /></div>
        <span>{n < 100 ? "Loading portfolio" : "Ready"}</span>
      </div>
    </div>
  );
}
