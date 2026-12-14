"use client";
import { useEffect, useState } from "react";
import { SERVICES } from "@/lib/data";
import { sub } from "@/lib/st";

const S = 24;
const A = S * 0.866, B = S * 0.5;
const G = 96;
const LIFT = 30;
const iso = (u: number, v: number, k = 0): [number, number] => [(u - v) * A, (u + v) * B + k * G];
const mx = (k: number) => `matrix(${A} ${B} ${-A} ${B} 0 ${k * G})`;
const VB = { x: -470, y: -70, w: 1130, h: 4 * G + 10 * S + 110 };
const pct = (x: number, y: number) => ({ left: `${((x - VB.x) / VB.w) * 100}%`, top: `${((y - VB.y) / VB.h) * 100}%` });
const NS = { vectorEffect: "non-scaling-stroke" } as const;

const NET: [number, number][] = [[1.5, 2], [4, 1.2], [8.2, 1.6], [2.4, 5.4], [5, 5], [7.6, 4.4], [1.3, 8.4], [4.6, 8.6], [8.4, 8]];
const EDGE: [number, number][] = [[0, 1], [0, 4], [0, 3], [1, 2], [1, 4], [2, 5], [2, 4], [3, 4], [3, 6], [4, 5], [4, 7], [4, 8], [5, 8], [6, 7], [7, 8], [1, 5], [3, 7], [0, 8], [2, 6]];
const GLY = ["Σ", "∫", "∞", "{}", "", "∫", "∞", "Σ", "{}"];

function Web() {
  return (
    <>
      <rect x="1" y="1" width="8" height="8" {...NS} />
      <line x1="1" y1="2.1" x2="9" y2="2.1" {...NS} />
      {[1.6, 2.15, 2.7].map((x) => <circle key={x} cx={x} cy="1.55" r=".16" className="f" />)}
      <rect x="1.6" y="2.8" width="6.8" height="2.4" {...NS} />
      <text x="2" y="4.3" fontSize=".7">YOUR SITE</text>
      {[1.6, 3.95, 6.3].map((x) => <rect key={x} x={x} y="5.8" width="2.1" height="2.5" {...NS} />)}
      {[6.3, 6.7].map((y) => <line key={y} x1="1.9" y1={y + 0.6} x2="3.3" y2={y + 0.6} {...NS} />)}
    </>
  );
}

function App() {
  const ph = [[1, 1.2], [4.2, 2.6], [7.4, 1.2]];
  return (
    <>
      {ph.map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="1.9" height="3.6" rx=".3" {...NS} />
          <line x1={x + 0.3} y1={y + 0.6} x2={x + 1.6} y2={y + 0.6} {...NS} />
          <rect x={x + 0.3} y={y + 1} width="1.3" height="1.2" {...NS} />
        </g>
      ))}
      <path d="M2.9 3 H4.2 M6.1 4.4 H7.4" {...NS} />
      <rect x="1" y="6.4" width="8.3" height="2.6" {...NS} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={1.6 + i * 1.1} y1="8.6" x2={1.6 + i * 1.1} y2={8.4 - ((i * 37) % 13) / 7} className="bar" {...NS} />)}
      <text x="1.3" y="7" fontSize=".45">ADMIN</text>
    </>
  );
}

function Api() {
  return (
    <>
      {EDGE.map(([a, b], i) => <line key={i} x1={NET[a][0]} y1={NET[a][1]} x2={NET[b][0]} y2={NET[b][1]} className="ed" {...NS} />)}
      {NET.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={i === 4 ? 0.34 : 0.2} className="f nd" />
          {GLY[i] && <text x={x + 0.35} y={y - 0.3} fontSize=".6">{GLY[i]}</text>}
        </g>
      ))}
      <text x="5.5" y="5.6" fontSize=".45">/v1</text>
    </>
  );
}

function Sec() {
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <line x1={1 + i} y1="1" x2={1 + i} y2="9" className="ed" {...NS} />
          <line x1="1" y1={1 + i} x2="9" y2={1 + i} className="ed" {...NS} />
        </g>
      ))}
      <path d="M5 2.2 L7.4 3.1 V5.2 C7.4 6.9 6.3 7.9 5 8.4 C3.7 7.9 2.6 6.9 2.6 5.2 V3.1 Z" {...NS} />
      <path d="M4.1 5.3 L4.8 6 L6.1 4.5" {...NS} />
      {[[1, 7], [7, 1], [8, 6]].map(([x, y], i) => <path key={i} d={`M${x + 0.25} ${y + 0.25} l.5 .5 m0 -.5 l-.5 .5`} {...NS} />)}
      <line x1="1" y1="2" x2="9" y2="2" className="sc" {...NS}>
        <animate attributeName="y1" values="1;9;1" dur="5s" repeatCount="indefinite" />
        <animate attributeName="y2" values="1;9;1" dur="5s" repeatCount="indefinite" />
      </line>
    </>
  );
}

function Base() {
  return (
    <>
      {Array.from({ length: 21 }, (_, i) => (
        <g key={i}>
          <line x1={i * 0.5} y1="0" x2={i * 0.5} y2="10" className="ed" {...NS} />
          <line x1="0" y1={i * 0.5} x2="10" y2={i * 0.5} className="ed" {...NS} />
        </g>
      ))}
    </>
  );
}

const ART = [Web, App, Api, Sec];
const CODE = ["WEB", "APP", "API", "SEC"];

export default function IsoMap() {
  const [on, setOn] = useState(0);
  useEffect(() => {
    const read = () => {
      const i = ["s0", "s1", "s2", "s3"].indexOf(document.documentElement.dataset.on ?? "");
      if (i >= 0) setOn(i);
    };
    read();
    return sub(read);
  }, []);
  const s = SERVICES[on];
  const lift = (k: number) => (k === on ? -LIFT : k < on ? -LIFT * 0.4 : 0);
  const e3 = iso(0, 10, 3), e4 = iso(0, 10, 4);
  const arcA = `M-70 30 C -470 10, -470 ${3 * G + 120}, ${e3[0] - 40} ${e3[1]}`;
  const arcB = `M-40 6 C -330 -30, -340 ${4 * G + 150}, ${e4[0] - 40} ${e4[1]}`;

  return (
    <div className="iso">
      <div className="stk-a" key={on} aria-hidden="true">
        <p className="sm">Layer 1-{on + 1} / NODE_{CODE[on]}</p>
        <h3>{s.t}</h3>
        <p className="p">{s.d}</p>
      </div>
      <div className="iso-c" style={{ ["--r" as string]: (VB.w / VB.h).toFixed(3) }}>
        <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} aria-hidden="true">
          <g className="arcs">
            <path d={arcA} className="arc" />
            <path d={arcB} className="arc" />
            <path d={`M${e3[0] - 58} ${e3[1] - 18} l18 18 l-18 18`} className="ah" />
            <path d={`M${e4[0] - 58} ${e4[1] - 18} l18 18 l-18 18`} className="ah" />
            <rect className="pk" x="-4" y="-4" width="8" height="8"><animateMotion dur="3.2s" repeatCount="indefinite" path={arcA} /></rect>
            <rect className="pk" x="-4" y="-4" width="8" height="8"><animateMotion dur="4s" begin="1.2s" repeatCount="indefinite" path={arcB} /></rect>
            <text x="-440" y={2 * G + 20}>FIRST CALL</text>
            <text x="-440" y={2 * G + 36}>TO LAUNCH</text>
            <text x="-292" y={3 * G + 60}>SECURITY TESTED</text>
            <text x="-292" y={3 * G + 76}>BEFORE GO-LIVE</text>
          </g>
          <g className="ly base">
            <g transform={mx(4)}>
              <rect x="0" y="0" width="10" height="10" className="pl" {...NS} />
              <Base />
            </g>
          </g>
          {[3, 2, 1, 0].map((k) => {
            const Art = ART[k];
            return (
              <a key={k} href={`#s-${SERVICES[k].id}`} tabIndex={-1} className={`ly${k === on ? " on" : k < on ? " done" : ""}`} style={{ transform: `translateY(${lift(k)}px)` }}>
                <g transform={mx(k)}>
                  <rect x="0" y="0" width="10" height="10" className="pl" {...NS} />
                  <Art />
                  <text x=".4" y="9.6" fontSize=".42" className="tg">1-{k + 1} {CODE[k]}</text>
                </g>
              </a>
            );
          })}
          <g className="mt">
            <text x={VB.x + 10} y={VB.y + 18}>SVC_STACK / 4 LAYERS + BASE</text>
            <text x={VB.x + 10} y={VB.y + 32}>PORTO 41.16N 8.63W</text>
          </g>
        </svg>
        {SERVICES.map((x, k) => {
          const r = iso(10, 0, k);
          return (
            <a key={x.id} href={`#s-${x.id}`} className={`brk${k === on ? " on" : ""}`} style={pct(r[0] + 70, r[1] - 40)} aria-current={k === on ? "step" : undefined}>
              <b>1-{k + 1} {x.t}</b>
              {x.get.map((g) => <span key={g}>→ {g}</span>)}
            </a>
          );
        })}
        <p className="brk base-l" style={pct(iso(10, 0, 4)[0] + 70, iso(10, 0, 4)[1] - 40)}>
          <b>Your business</b>
          <span>→ Your customers</span>
          <span>→ Your team</span>
          <span>→ The tools you already use</span>
        </p>
      </div>
    </div>
  );
}
