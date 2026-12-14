"use client";
import { useEffect, useState } from "react";
import { SERVICES } from "@/lib/data";
import { sub } from "@/lib/st";
import { useT } from "@/lib/lang";

const VW = 1240, VH = 560;
type Nd = { id: string; x: number; y: number; lb: string; ic: string; s?: number; ice?: boolean };

const N: Nd[] = [
  { id: "in", x: 80, y: 300, lb: "IN", ic: "in" },
  { id: "web", x: 300, y: 140, lb: "WEB", ic: "web", s: 0 },
  { id: "fw", x: 300, y: 440, lb: "ICE", ic: "ice", ice: true },
  { id: "app", x: 560, y: 300, lb: "APP", ic: "app", s: 1 },
  { id: "db", x: 560, y: 80, lb: "DB", ic: "db", ice: true },
  { id: "api", x: 800, y: 460, lb: "API", ic: "api", s: 2 },
  { id: "log", x: 840, y: 160, lb: "LOG", ic: "db", ice: true },
  { id: "sec", x: 1040, y: 300, lb: "SEC", ic: "sec", s: 3 },
  { id: "out", x: 1180, y: 300, lb: "LIVE", ic: "out" },
];
const at = (id: string) => N.find((n) => n.id === id)!;
const ROUTE = ["in", "web", "app", "api", "sec", "out"];
const SIDE: [string, string][] = [["in", "fw"], ["fw", "app"], ["web", "db"], ["db", "log"], ["log", "sec"], ["app", "log"], ["fw", "api"]];

const wire = (a: string, b: string) => {
  const p = at(a), q = at(b);
  const mx = Math.round((p.x + q.x) / 2 / 20) * 20;
  return `M${p.x} ${p.y}H${mx}V${q.y}H${q.x}`;
};

function Glyph({ n }: { n: string }) {
  switch (n) {
    case "web": return <g><rect x="-13" y="-10" width="26" height="20" /><line x1="-13" y1="-4" x2="13" y2="-4" /></g>;
    case "app": return <g><rect x="-8" y="-13" width="16" height="26" rx="2" /><line x1="-3" y1="9" x2="3" y2="9" /></g>;
    case "api": return <g><path d="M-6 -12 Q-11 -12 -11 -6 V-2 L-14 0 L-11 2 V6 Q-11 12 -6 12" /><path d="M6 -12 Q11 -12 11 -6 V-2 L14 0 L11 2 V6 Q11 12 6 12" /></g>;
    case "sec": return <g><path d="M0 -14 L12 -9 V0 Q12 9 0 14 Q-12 9 -12 0 V-9 Z" /><path d="M-5 0 L-1 4 L6 -4" /></g>;
    case "in": return <path d="M-6 -9 L8 0 L-6 9 Z" />;
    case "out": return <path d="M0 -10 L10 8 L-10 8 Z" />;
    case "db": return <g><ellipse cx="0" cy="-8" rx="11" ry="4" /><path d="M-11 -8 V8 Q0 14 11 8 V-8" /></g>;
    default: return <g><rect x="-10" y="-4" width="20" height="14" /><path d="M-6 -4 V-9 Q0 -15 6 -9 V-4" /></g>;
  }
}

const oct = (s: number, c: number) => `M${-s + c} ${-s}H${s - c}L${s} ${-s + c}V${s - c}L${s - c} ${s}H${-s + c}L${-s} ${s - c}V${-s + c}Z`;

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

  const cur = at(ROUTE[on + 1]);
  const svc = t.svc[on];
  const hop = (k: number) => (k <= on ? "ok" : "");

  return (
    <div className="iso" style={{ ["--cx" as string]: cur.x / VW }}>
      <div className="stk-a" key={`${on}-${t.svcH}`} aria-hidden="true">
        <p className="sm">{t.stage} {on + 1}/4 / NODE_{at(ROUTE[on + 1]).lb}</p>
        <h3>{svc.t}</h3>
        <p className="p">{svc.d}</p>
        <ul className="mp-get">{svc.get.map((g) => <li key={g}>{g}</li>)}</ul>
        <p className="sm">{t.stack}: {SERVICES[on].stack}</p>
      </div>
      <div className="iso-c" style={{ ["--r" as string]: VW / VH }}>
        <svg viewBox={`0 0 ${VW} ${VH}`} className="mp" aria-hidden="true">
          <defs>
            <pattern id="mpd" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1.1" className="mp-dot" /></pattern>
          </defs>
          <rect x="0" y="0" width={VW} height={VH} fill="url(#mpd)" className="mp-bg" />
          <path className="mp-fr" d={`M0 24V0H24M${VW - 24} 0H${VW}V24M${VW} ${VH - 24}V${VH}H${VW - 24}M24 ${VH}H0V${VH - 24}`} />
          <text x="20" y="40" className="mp-tx">SECTOR 01 / ROUTE ARC-4</text>
          <text x={VW - 20} y={VH - 20} className="mp-tx" textAnchor="end">HOP {on + 1}/4 / ICE BYPASSED {Math.min(on + 1, 3)}/3</text>
          <line className="mp-sw" x1="0" y1="0" x2="0" y2={VH} />
          {SIDE.map(([a, b]) => <path key={a + b} className="mp-w" d={wire(a, b)} />)}
          {ROUTE.slice(1).map((id, k) => (
            <path key={id} className={`mp-w mp-r ${hop(k)}${k === on ? " live" : ""}`} d={wire(ROUTE[k], id)} pathLength={1} />
          ))}
          {ROUTE.slice(1, 5).map((id, k) => k === on && (
            <circle key={`p${on}`} r="5" className="mp-pk">
              <animateMotion dur="1.6s" repeatCount="indefinite" path={wire(ROUTE[k], id)} />
            </circle>
          ))}
          {N.map((n) => {
            const st = n.ice ? "ice" : n.id === "in" ? "ok" : n.id === "out" ? (on === 3 ? "ok" : "") : n.s! < on ? "ok" : n.s === on ? "on" : "";
            const g = (
              <g className={`mp-n ${st}`} transform={`translate(${n.x} ${n.y})`}>
                <path className="mp-b" d={oct(n.ice ? 26 : 34, n.ice ? 7 : 10)} />
                <g className="mp-g"><Glyph n={n.ic} /></g>
                <text y={n.ice ? 46 : 58} className="mp-l" textAnchor="middle">{n.lb}{n.s !== undefined ? ` 0${n.s + 1}` : ""}</text>
              </g>
            );
            return n.s !== undefined
              ? <a key={n.id} href={`#s-${SERVICES[n.s].id}`} tabIndex={-1} className="mp-a">{g}</a>
              : <g key={n.id}>{g}</g>;
          })}
          <g className="mp-cur" style={{ transform: `translate(${cur.x}px, ${cur.y}px)` }}>
            <path d="M-52 -36V-52H-36M36 -52H52V-36M52 36V52H36M-36 52H-52V36" />
            <circle r="44" className="mp-ring" />
            <text x="58" y="-40" className="mp-tx mp-ct">ACCESS {String(on + 1).padStart(2, "0")}</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
