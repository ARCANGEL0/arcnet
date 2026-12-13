"use client";
import { useEffect, useRef, useState } from "react";
import Px from "./Px";
import { st, sub, TOASTS } from "@/lib/st";

export default function Toast() {
  const [tst, setTst] = useState<{ id: number; k: string; t: string; d: string } | null>(null);
  const seen = useRef(new Set<string>());
  const n = useRef(0);

  useEffect(() => {
    let timer = 0;
    const off = sub(() => {
      const k = st.k;
      if (seen.current.has(k) || !TOASTS[k]) return;
      seen.current.add(k);
      const [t, d] = TOASTS[k];
      setTst({ id: ++n.current, k, t, d });
      clearTimeout(timer);
      timer = window.setTimeout(() => setTst(null), 3600);
    });
    return () => { off(); clearTimeout(timer); };
  }, []);

  if (!tst) return null;
  return (
    <div key={tst.id} className="toast" aria-hidden="true">
      <span className="toast-i"><Px n="info" /></span>
      <div>
        <b>{tst.t}</b>
        <span>{tst.d}</span>
      </div>
      <i className="toast-bar" />
    </div>
  );
}
