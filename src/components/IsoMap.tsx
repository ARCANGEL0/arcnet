"use client";
import { useEffect, useState } from "react";
import { SERVICES } from "@/lib/data";
import { sub } from "@/lib/st";

const S = 40;
const iso = (x: number, y: number): [number, number] => [(x - y) * S * 0.866, (x + y) * S * 0.5];
const pt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const ctr = (g: G) => iso(g[0] + 0.5, g[1] + 0.5);

type G = [number, number];
const N = 11;
const START: G = [0, 9];
const END: G = [10, 10];
const NODE: G[] = [[2, 5], [6, 8], [5, 3], [9, 5]];
const ICE: G[] = [[3, 1], [10, 2], [9, 0], [0, 2], [7, 0], [1, 10], [4, 7], [8, 2]];
const CODE = ["WEB", "APP", "API", "SEC"];
const CHAIN: G[] = [START, ...NODE, END];
const OFF: G[] = [[150, -150], [-150, 0], [150, -150], [130, -150]];

const VB = (() => {
  const a = iso(0, N), b = iso(N, 0), c = iso(N, N);
  return { x: a[0] - 40, y: -150, w: b[0] - a[0] + 80, h: c[1] + 190 };
})();

const tile = (g: G, lift = 0) => {
  const [x, y] = g;
  return [iso(x, y), iso(x + 1, y), iso(x + 1, y + 1), iso(x, y + 1)].map(([a, b]) => pt([a, b - lift])).join(" ");
};

const cube = (g: G, h: number) => {
  const [x, y] = g;
  const up = (p: [number, number]): [number, number] => [p[0], p[1] - h];
  const a = iso(x, y + 1), b = iso(x + 1, y + 1), c = iso(x + 1, y);
  return {
    top: tile(g, h),
    l: [a, b, up(b), up(a)].map(pt).join(" "),
    r: [b, c, up(c), up(b)].map(pt).join(" "),
  };
};

const link = (a: G, b: G) => {
  const p = ctr(a), m = ctr([b[0], a[1]]), q = ctr(b);
  return `M${pt(p)} L${pt(m)} L${pt(q)}`;
};

const pct = (p: [number, number]) => ({ left: `${((p[0] - VB.x) / VB.w) * 100}%`, top: `${((p[1] - VB.y) / VB.h) * 100}%` });

export default function IsoMap() {
  const [on, setOn] = useState(0);
  useEffect(() => {
    const read = () => {
      const b = document.documentElement.dataset.on ?? "";
      const i = ["s0", "s1", "s2", "s3"].indexOf(b);
      if (i >= 0) setOn(i);
    };
    read();
    return sub(read);
  }, []);

  const s = SERVICES[on];
  const np = ctr(NODE[on]);
  const top: [number, number] = [np[0], np[1] - 46];
  const o = OFF[on];
  const right = o[0] > 0;
  const anc: [number, number] = [np[0] + o[0], np[1] + o[1]];

  return (
    <div className="iso">
      <div className="iso-c" style={{ ["--r" as string]: (VB.w / VB.h).toFixed(3) }}>
        <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} aria-hidden="true">
          <g className="iso-grid">
            {Array.from({ length: N + 1 }, (_, i) => (
              <g key={i}>
                <line x1={iso(i, 0)[0]} y1={iso(i, 0)[1]} x2={iso(i, N)[0]} y2={iso(i, N)[1]} />
                <line x1={iso(0, i)[0]} y1={iso(0, i)[1]} x2={iso(N, i)[0]} y2={iso(N, i)[1]} />
              </g>
            ))}
          </g>
          {ICE.map((g, i) => {
            const c = cube(g, 10);
            return <g key={i} className="ice"><polygon points={c.l} /><polygon points={c.r} /><polygon points={c.top} /></g>;
          })}
          {CHAIN.slice(1).map((b, i) => {
            const d = link(CHAIN[i], b);
            const hot = i <= on;
            return (
              <g key={i} className={`lnk${hot ? " hot" : ""}`}>
                <path d={d} />
                {hot && <rect className="pk" x="-3" y="-3" width="6" height="6"><animateMotion dur={`${1.6 + i * 0.2}s`} repeatCount="indefinite" path={d} /></rect>}
              </g>
            );
          })}
          <g className="term">
            <polygon points={tile(START)} />
            <text x={ctr(START)[0]} y={ctr(START)[1] + 34}>YOU</text>
          </g>
          <g className={`term${on === 3 ? " hot" : ""}`}>
            <polygon points={tile(END)} />
            <text x={ctr(END)[0]} y={ctr(END)[1] + 34}>LAUNCH</text>
          </g>
          {NODE.map((g, i) => {
            const c = cube(g, 26);
            const st = i < on ? " done" : i === on ? " on" : "";
            const p = ctr(g);
            return (
              <a key={i} href={`#s-${SERVICES[i].id}`} className={`nd${st}`} tabIndex={-1}>
                <polygon className="nd-b" points={tile(g)} />
                <g className="nd-k">
                  <polygon className="nd-l" points={c.l} />
                  <polygon className="nd-r" points={c.r} />
                  <polygon className="nd-t" points={c.top} />
                  <text x={p[0]} y={p[1] - 22}>{CODE[i]}</text>
                </g>
                <text className="nd-n" x={p[0]} y={p[1] + 38}>1-{i + 1}</text>
              </a>
            );
          })}
          <g className="scan" key={on}>
            <path className="ld" d={`M${pt(top)} L${pt([anc[0], anc[1] < top[1] ? top[1] - 40 : top[1] + 40])} L${pt(anc)}`} />
            {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
              <path key={i} d={`M${np[0] + a * 50} ${(b < 0 ? np[1] - 64 : np[1] + 24) - b * 12} V${b < 0 ? np[1] - 64 : np[1] + 24} H${np[0] + a * 50 - a * 12}`} />
            ))}
          </g>
        </svg>
        <div className={`co${right ? "" : " lf"}`} style={pct(anc)} key={on} aria-hidden="true">
          <div className="co-h"><span>NODE_{CODE[on]}</span><span>1-{on + 1} / 1-4</span></div>
          <div className="co-b">
            <h3>{s.t}</h3>
            <p className="p">{s.d}</p>
            <ul className="dia">{s.get.map((g) => <li key={g}>{g}</li>)}</ul>
            <p className="sm stk">( Stack: {s.stack.replaceAll(", ", " / ")} )</p>
          </div>
        </div>
      </div>
      <nav className="iso-k" aria-label="Services">
        {SERVICES.map((x, i) => <a key={x.id} href={`#s-${x.id}`} className={`chip${i === on ? " on" : i < on ? " done" : ""}`} aria-current={i === on ? "step" : undefined}><span>1-{i + 1}</span>{x.t}</a>)}
      </nav>
    </div>
  );
}
