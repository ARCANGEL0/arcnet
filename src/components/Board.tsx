"use client";
import { useEffect, useState } from "react";
import { SERVICES } from "@/lib/data";
import { sub } from "@/lib/st";
import { useT } from "@/lib/lang";

const CODE = ["b0", "b1", "c2", "d3"];
const NM = ["WEB_NODE", "APP_NODE", "API_GATE", "SEC_WALL"];

export default function Board() {
  const t = useT();
  const [on, setOn] = useState(0);
  useEffect(() => {
    const read = () => {
      const i = ["s0", "s1", "s2", "s3"].indexOf(document.documentElement.dataset.on ?? "");
      if (i >= 0) setOn(i);
    };
    read();
    return sub(read);
  }, []);
  const svc = t.svc[on];
  return (
    <div className="hk">
      <ol className="hk-r">
        {SERVICES.map((s, i) => (
          <li key={s.id} className={i < on ? "ok" : i === on ? "on" : ""}>
            <a href={`#s-${s.id}`} tabIndex={-1}><b>{CODE[i]}</b><span>{NM[i]}</span></a>
          </li>
        ))}
      </ol>
      <div className="hk-p" key={`${on}-${t.svcH}`} aria-hidden="true">
        <p className="sm"><span className="hk-c">{CODE[on]}</span>{t.stage} {on + 1}/4 / {NM[on]} / 75/75</p>
        <h3>{svc.t}</h3>
        <p className="p">{svc.d}</p>
        <ul className="mp-get">{svc.get.map((g) => <li key={g}>{g}</li>)}</ul>
        <p className="sm">{t.stack}: {SERVICES[on].stack}</p>
      </div>
    </div>
  );
}
