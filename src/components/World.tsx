"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { st, sub } from "@/lib/st";

type Th = "light" | "dark";
const S2 = Math.SQRT1_2;
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const sm = (t: number) => t * t * (3 - 2 * t);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const uv2 = (u: number, v: number) => new THREE.Vector3((u + v) * S2, 0, (v - u) * S2);

type Kind = "core" | "stack" | "drum" | "puck" | "lock";
type Hop = { id: string; u: number; v: number; code: string; nm: string; kind: Kind; d: number; side: number };

const ROUTE: Hop[] = [
  { id: "hero", u: 0, v: 0, code: "a0", nm: "ARC_CORE", kind: "core", d: 28.0, side: 1 },
  { id: "s0", u: 8, v: -2.5, code: "b0", nm: "WEB_NODE", kind: "stack", d: 20.6, side: 1 },
  { id: "s1", u: 14, v: 1.5, code: "b1", nm: "APP_NODE", kind: "drum", d: 20.6, side: 1 },
  { id: "s2", u: 20, v: -2, code: "c2", nm: "API_GATE", kind: "stack", d: 20.6, side: 1 },
  { id: "s3", u: 26, v: 2, code: "d3", nm: "SEC_WALL", kind: "lock", d: 20.6, side: 1 },
  { id: "steps", u: 33, v: -1, code: "e4", nm: "BUILD_PIPE", kind: "puck", d: 31.3, side: 0.4 },
  { id: "work", u: 41, v: 0, code: "f5", nm: "ARCHIVE", kind: "stack", d: 39.6, side: 0.3 },
  { id: "revs", u: 49, v: -2.5, code: "g6", nm: "SIGNAL", kind: "drum", d: 29.7, side: 0 },
  { id: "contact", u: 56, v: 0.5, code: "h7", nm: "UPLINK", kind: "core", d: 26.4, side: 0.9 },
];
const IDX: Record<string, number> = Object.fromEntries(ROUTE.map((r, i) => [r.id, i]));
const RP = ROUTE.map((r) => uv2(r.u, r.v));
const FILE: Record<string, string> = { hero: "arc_core.sys", s0: "web_node.bin", s1: "app_node.apk", s2: "api_gate.sock", s3: "sec_wall.pem", steps: "build_pipe.yml", work: "archive.tar", revs: "signal.log", contact: "uplink.tx" };

const BOX: Record<Kind, [number, number]> = { stack: [0.5, 1.45], drum: [0.6, 0.75], puck: [0.55, 0.3], lock: [0.8, 1.35], core: [1.2, 1.15] };

type Dec = { p: THREE.Vector3; kind: Kind; tag: string; num: number; to: number };
const DEC: Dec[] = (() => {
  const r = rnd(7);
  const out: Dec[] = [];
  const kinds: Kind[] = ["puck", "drum", "stack", "puck"];
  ROUTE.forEach((h, i) => {
    for (let k = 0; k < 3; k++) {
      const sgn = k % 2 ? 1 : -1;
      const u = h.u + (r() - 0.3) * 6;
      const v = h.v + sgn * (3.6 + r() * 3.2);
      out.push({ p: uv2(u, v), kind: kinds[Math.floor(r() * 4)], tag: `[${Math.floor(100 + r() * 900)},${Math.floor(400 + r() * 1100)}]`, num: (r() - 0.5) * 300, to: i });
    }
  });
  return out;
})();

const ICE = [1, 3, 6];
const RIDGE = [
  { u: 2, v: -8.6, w: 13, n: 30, s: 11 },
  { u: 24, v: -9.2, w: 11, n: 26, s: 12 },
  { u: 45, v: -9, w: 14, n: 32, s: 13 },
];

type Pal = {
  bg: string; floor: string; line: string; dot: string; ink: string; inv: string; dim: string; wire: string; side: string;
  hot: string; pk: string; glass: string; edge: string; core: string; plate: string; sh: number; ga: number;
};
const PAL: Record<Th, Pal> = {
  light: {
    bg: "#E3E4E2", floor: "#E7E8E6", line: "#D8D9D7", dot: "#8F9295", ink: "#17191B", inv: "#F6F7F7", dim: "#7E8184",
    wire: "#A4A7AA", side: "#BBBEC0", hot: "#17191B", pk: "#ffffff", glass: "#FAFBFC", edge: "#26292C", core: "#2A2D30",
    plate: "rgba(26,28,31,0.88)", sh: 0.28, ga: 0.1,
  },
  dark: {
    bg: "#000000", floor: "#000000", line: "#120700", dot: "#8a4510", ink: "#ff8c2e", inv: "#000000", dim: "#b0581a",
    wire: "#8a4510", side: "#5a2a08", hot: "#ff8c2e", pk: "#ffd2a8", glass: "#ff8c2e", edge: "#ff8c2e", core: "#000000",
    plate: "rgba(255,140,46,0.92)", sh: 0, ga: 0.05,
  },
};

const fam = (v: string, fb: string) => {
  const s = getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  return s || fb;
};

const mkCanvas = (w: number, h: number, f: (x: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  f(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const glyphTex = (mono: string) => {
  const t = mkCanvas(256, 32, (x) => {
    x.fillStyle = "#fff"; x.font = `700 24px ${mono}`; x.textAlign = "center"; x.textBaseline = "middle";
    " .:-=+*#".split("").forEach((c, i) => x.fillText(c, i * 32 + 16, 17));
  });
  t.colorSpace = THREE.NoColorSpace;
  return t;
};

const shadowTex = () => mkCanvas(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.45, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});

const plateTex = (h: Hop, i: number, p: Pal, sans: string, mono: string) => mkCanvas(1024, 640, (x) => {
  const r = rnd(90 + i * 13);
  x.fillStyle = p.dim;
  for (let gx = 20; gx < 1024; gx += 30) for (let gy = 20; gy < 640; gy += 30) x.fillRect(gx, gy, 2, 2);
  x.fillStyle = p.ink; x.font = `600 22px ${mono}`;
  x.fillText("node", 40, 44);
  x.fillStyle = p.plate; x.fillRect(40, 60, 210, 210);
  x.fillStyle = p.inv; x.font = `500 140px ${sans}`; x.textAlign = "center"; x.fillText(h.code.toUpperCase(), 145, 215);
  x.textAlign = "left";
  x.fillStyle = p.plate; x.fillRect(250, 270, 120, 120);
  x.strokeStyle = p.inv; x.lineWidth = 6;
  x.beginPath(); x.moveTo(310, 300); x.lineTo(310, 360); x.moveTo(280, 330); x.lineTo(340, 330); x.stroke();
  x.fillStyle = p.ink; x.font = `500 22px ${mono}`;
  const rows = [["status", "online"], ["port", String([443, 8443, 22, 5432, 3000][i % 5])], ["seq", "0x" + (0x3fa2 + i * 2311).toString(16)]];
  rows.forEach(([a, b], k) => { x.globalAlpha = 0.55; x.fillText(a, 300, 96 + k * 52); x.globalAlpha = 1; x.fillText(b, 420, 96 + k * 52); });
  for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) if (r() > 0.48 || (a < 3 && b < 3) || (a > 8 && b < 3) || (a < 3 && b > 8)) x.fillRect(40 + a * 13, 300 + b * 13, 12, 12);
  x.save(); x.beginPath(); x.rect(630, 60, 350, 150); x.clip();
  x.strokeStyle = p.ink; x.globalAlpha = 0.5; x.lineWidth = 3;
  for (let k = -200; k < 400; k += 18) { x.beginPath(); x.moveTo(630 + k, 210); x.lineTo(630 + k + 150, 60); x.stroke(); }
  x.restore(); x.globalAlpha = 1;
  x.strokeStyle = p.ink; x.lineWidth = 2; x.strokeRect(630, 60, 350, 150);
  x.font = `500 74px ${sans}`; x.fillText(h.nm.replace("_", " "), 400, 380);
  x.fillRect(400, 410, 580, 2);
  x.font = `500 22px ${mono}`;
  x.fillText(`lat ${8 + Math.floor(r() * 30)} ms`, 400, 450);
  x.fillText(`ttl ${[64, 128, 255][i % 3]}`, 600, 450);
  x.fillText("75/75", 900, 450);
  x.globalAlpha = 0.6;
  ["//", "//", "//", "::"].forEach((s, k) => x.fillText(s, 40 + k * 120, 600));
  x.fillText(`${String(i + 1).padStart(3, "0")}`, 900, 600);
  x.globalAlpha = 1;
  for (let k = 0; k < 6; k++) x.fillRect(630 + r() * 340, 240 + r() * 40, 14 + r() * 30, 4);
});

const sheetTex = (i: number, p: Pal, mono: string) => mkCanvas(512, 256, (x) => {
  if (p.sh) { x.fillStyle = "rgba(255,255,255,.42)"; x.fillRect(4, 4, 504, 248); }
  x.strokeStyle = p.ink; x.lineWidth = 2;
  const L = 22;
  ([[4, 4, 1, 1], [508, 4, -1, 1], [4, 252, 1, -1], [508, 252, -1, -1]] as const).forEach(([a, b, sx, sy]) => {
    x.beginPath(); x.moveTo(a, b + L * sy); x.lineTo(a, b); x.lineTo(a + L * sx, b); x.stroke();
  });
  x.fillStyle = p.dim;
  for (let gx = 24; gx < 512; gx += 24) for (let gy = 24; gy < 256; gy += 24) x.fillRect(gx, gy, 2, 2);
  x.fillStyle = p.ink; x.font = `500 26px ${mono}`;
  x.fillText(`object (${i + 1})`, 26, 52);
  x.globalAlpha = 0.6; x.font = `500 20px ${mono}`;
  x.fillText(FILE[ROUTE[i].id], 26, 84);
  x.fillText("route locked", 26, 110);
  x.globalAlpha = 1;
});

const wireVs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const wireFs = `uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform float uP;uniform float uT;uniform float uO;varying vec2 vUv;
void main(){float x=vUv.x;float lit=step(x,uP);
float q=fract(x*5.-uT*.45);float pk=smoothstep(0.,.01,q)*(1.-smoothstep(.01,.04,q));
float head=exp(-abs(x-uP)*70.)*step(.001,uP)*step(uP,.999);
vec3 c=mix(uA,uB,lit);c=mix(c,uC,clamp(pk*lit+head,0.,1.));
gl_FragColor=vec4(c,uO*(.75+.25*lit));}`;

const curve = (a: THREE.Vector3, b: THREE.Vector3, bend: number) => {
  const m = a.clone().add(b).multiplyScalar(0.5);
  const d = b.clone().sub(a);
  const n = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(d.length() * bend);
  m.add(n);
  return new THREE.QuadraticBezierCurve3(a.clone().setY(0.05), m.setY(0.05), b.clone().setY(0.05));
};

const traceVs = `attribute float aD;varying float vD;void main(){vD=aD;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const traceFs = `uniform vec3 uC;uniform float uW;uniform float uT;varying float vD;
void main(){float r=uW*9.;if(vD>r)discard;float e=1.-smoothstep(r-.6,r,vD);float fl=.8+.2*step(.5,fract(sin(floor(uT*14.)+vD*3.)*43758.5));
gl_FragColor=vec4(uC,(.5+.5*e)*fl*min(1.,uW*3.));}`;

const ringFs = `uniform vec3 uC;uniform float uO;uniform float uT;uniform float uDash;varying vec2 vUv;
void main(){vec2 p=vUv-.5;float a=atan(p.y,p.x)/6.2832+.5;float d=uDash>0.?step(.45,fract(a*uDash+uT*.05)):1.;gl_FragColor=vec4(uC,uO*d);}`;

const beamFs = `uniform vec3 uC;uniform float uO;varying vec2 vUv;void main(){gl_FragColor=vec4(uC,uO*pow(1.-vUv.y,1.6));}`;

const glassVs = `varying vec3 vN;varying vec3 vW;varying vec3 vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vL=position;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const glassFs = `uniform vec3 uG;uniform float uA;uniform float uK;varying vec3 vN;varying vec3 vW;varying vec3 vL;
void main(){vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);vec3 v=normalize(cameraPosition-vW);
float fr=pow(1.-abs(dot(n,v)),2.2);float top=smoothstep(.8,.95,n.y);
float sc=step(.55,fract(vW.y*26.))*.035;
float sh=smoothstep(.0,.05,.06-abs(fract((vL.x+vL.z)*.6+vL.y*.9+uK)-.5));
vec3 c=mix(uG,vec3(1.),fr*.5+top*.25+sh*.5);
float a=uA+fr*.42+top*.08+sc+sh*.22;
gl_FragColor=vec4(c,a*(gl_FrontFacing?1.:.5));}`;

function buildTraces(o: THREE.Vector3, seed: number) {
  const r = rnd(seed);
  const pos: number[] = [], dist: number[] = [], idx: number[] = [];
  const ends: THREE.Vector3[] = [];
  const W = 0.026;
  const dirs = Array.from({ length: 8 }, (_, i) => new THREE.Vector3(Math.cos((i * Math.PI) / 4), 0, Math.sin((i * Math.PI) / 4)));
  const seg = (a: THREE.Vector3, b: THREE.Vector3, d0: number) => {
    const d = b.clone().sub(a);
    const len = d.length();
    const n = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(W);
    const base = pos.length / 3;
    for (const [q, dd] of [[a.clone().add(n), d0], [a.clone().sub(n), d0], [b.clone().add(n), d0 + len], [b.clone().sub(n), d0 + len]] as [THREE.Vector3, number][]) {
      pos.push(q.x, 0.022, q.z); dist.push(dd);
    }
    idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    return d0 + len;
  };
  const sq = (c: THREE.Vector3, d0: number) => {
    const s = 0.1;
    const base = pos.length / 3;
    for (const [dx, dz] of [[-s, -s], [s, -s], [-s, s], [s, s]]) { pos.push(c.x + dx, 0.023, c.z + dz); dist.push(d0); }
    idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
  };
  for (let b = 0; b < 7; b++) {
    let di = Math.floor(r() * 8);
    let p = o.clone().add(dirs[di].clone().multiplyScalar(1.3));
    let d0 = 0;
    const steps = 2 + Math.floor(r() * 3);
    for (let s = 0; s < steps; s++) {
      const len = 0.8 + r() * 1.8;
      const q = p.clone().add(dirs[di].clone().multiplyScalar(len));
      d0 = seg(p, q, d0);
      p = q;
      di = (di + (r() > 0.5 ? 1 : 7)) % 8;
      if (r() > 0.6) {
        const fork = (di + (r() > 0.5 ? 2 : 6)) % 8;
        const q2 = p.clone().add(dirs[fork].clone().multiplyScalar(0.6 + r()));
        const e = seg(p, q2, d0);
        sq(q2, e);
        ends.push(q2);
      }
    }
    sq(p, d0);
    ends.push(p);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aD", new THREE.Float32BufferAttribute(dist, 1));
  g.setIndex(idx);
  return { g, ends };
}

function ridgeGeo(o: { u: number; v: number; w: number; n: number; s: number }, mob: boolean) {
  const r = rnd(o.s);
  const pk = Array.from({ length: 3 }, () => ({ a: (r() - 0.5) * o.w * 0.7, b: (r() - 0.5) * 3, h: 1.2 + r() * 1.8, s: 1.2 + r() * 2.2 }));
  const M = mob ? 60 : 110;
  const pos: number[] = [], hh: number[] = [], tp: number[] = [], idx: number[] = [];
  for (let l = 0; l < o.n; l++) {
    const v = o.v - l * 0.26;
    const lb = (o.n / 2 - l) * 0.26;
    const base = pos.length / 3;
    for (let m = 0; m <= M; m++) {
      const a = (m / M - 0.5) * o.w;
      let h = 0.015;
      for (const q of pk) h += q.h * Math.exp(-((a - q.a) ** 2 + (lb - q.b) ** 2) / (q.s * q.s));
      h += h > 0.1 ? (r() - 0.5) * 0.12 * Math.min(1, h) : 0;
      h = Math.max(0.015, h * sm(cl(1 - Math.abs(m / M - 0.5) * 2)) + 0.015);
      const w = uv2(o.u + a, v);
      for (const t of [0, 1]) { pos.push(w.x, 0, w.z); hh.push(h); tp.push(t); }
    }
    for (let m = 0; m < M; m++) { const k = base + m * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aH", new THREE.Float32BufferAttribute(hh, 1));
  g.setAttribute("aT", new THREE.Float32BufferAttribute(tp, 1));
  g.setIndex(idx);
  return g;
}
const ridgeVs = `attribute float aH;attribute float aT;uniform float uT;uniform float uS;varying float vY;varying float vH;varying float vD;
void main(){vec3 p=position;float h=aH*uS*(.92+.08*sin(uT*.7+p.x*.9+p.z*.4));p.y=aT*h;vY=p.y;vH=h;vec4 w=modelMatrix*vec4(p,1.);vD=length(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}`;
const ridgeFs = `uniform vec3 uF;uniform vec3 uL;uniform vec3 uI;uniform vec3 uBg;uniform float uK;varying float vY;varying float vH;varying float vD;
void main(){float ln=step(vH-vY,uK);vec3 c=mix(uF,mix(uL,uI,smoothstep(.2,2.4,vH)),ln);c=mix(c,uBg,smoothstep(34.,90.,vD));gl_FragColor=vec4(c,1.);}`;

function nodeMesh(kind: Kind, p: Pal, dark: boolean, gm: THREE.ShaderMaterial, sht: THREE.Texture, big = 1) {
  const g = new THREE.Group();
  const core = dark ? new THREE.MeshBasicMaterial({ color: "#000" }) : new THREE.MeshStandardMaterial({ color: p.core, roughness: 0.35, metalness: 0.3 });
  const lite = new THREE.MeshBasicMaterial({ color: dark ? p.ink : "#ffffff", toneMapped: false });
  const em = new THREE.LineBasicMaterial({ color: p.edge, transparent: true, opacity: dark ? 1 : 0.7 });
  const glass = (geo: THREE.BufferGeometry, y: number) => {
    const m = new THREE.Mesh(geo, gm); m.position.y = y; m.renderOrder = 2;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), em));
    g.add(m); return m;
  };
  const solid = (geo: THREE.BufferGeometry, y: number, mt: THREE.Material = core, e = dark) => {
    const m = new THREE.Mesh(geo, mt); m.position.y = y;
    if (e) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), em));
    g.add(m); return m;
  };
  if (kind === "stack") {
    glass(new THREE.BoxGeometry(0.82, 1.3, 0.82), 0.65);
    for (const y of [0.28, 0.6, 0.92]) solid(new THREE.BoxGeometry(0.56, 0.2, 0.56), y);
    for (const y of [0.28, 0.6, 0.92]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.035, 0.02), lite); s.position.set(0, y, 0.285); g.add(s); const s2 = s.clone(); s2.rotation.y = Math.PI / 2; s2.position.set(0.285, y, 0); g.add(s2); }
  } else if (kind === "drum") {
    glass(new THREE.CylinderGeometry(0.55, 0.55, 0.7, 32), 0.35);
    for (const y of [0.16, 0.34, 0.52]) solid(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 28), y);
    const t = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.24, 32), lite); t.rotation.x = -Math.PI / 2; t.position.y = 0.58; g.add(t);
  } else if (kind === "puck") {
    glass(new THREE.CylinderGeometry(0.5, 0.52, 0.26, 32), 0.13);
    solid(new THREE.CylinderGeometry(0.3, 0.32, 0.14, 28), 0.08);
    const t = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.21, 32), lite); t.rotation.x = -Math.PI / 2; t.position.y = 0.16; g.add(t);
  } else if (kind === "lock") {
    glass(new THREE.CylinderGeometry(0.72, 0.76, 0.34, 6), 0.17);
    solid(new THREE.CylinderGeometry(0.42, 0.46, 0.2, 6), 0.12);
    const sh = new THREE.Shape();
    sh.moveTo(0, 0.42); sh.lineTo(0.34, 0.28); sh.lineTo(0.34, 0); sh.quadraticCurveTo(0.34, -0.3, 0, -0.42); sh.quadraticCurveTo(-0.34, -0.3, -0.34, 0); sh.lineTo(-0.34, 0.28); sh.closePath();
    const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false });
    sg.translate(0, 0, -0.03);
    const m = new THREE.Mesh(sg, gm); m.position.set(0, 0.92, 0); m.rotation.y = Math.PI / 4; m.renderOrder = 2;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(sg, 30), em));
    g.add(m);
    const k = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), lite); k.position.set(0.03, 0.95, 0.03); k.rotation.y = Math.PI / 4; g.add(k);
  } else {
    glass(new THREE.CylinderGeometry(1.0, 1.08, 0.36, 6), 0.18);
    glass(new THREE.CylinderGeometry(0.66, 0.72, 0.56, 6), 0.64);
    solid(new THREE.CylinderGeometry(0.5, 0.56, 0.2, 6), 0.1);
    const oc = solid(new THREE.OctahedronGeometry(0.28, 0), 0.66, dark ? core : new THREE.MeshStandardMaterial({ color: p.core, roughness: 0.2, metalness: 0.5, flatShading: true }), true);
    oc.name = "spin";
    const t = new THREE.Mesh(new THREE.RingGeometry(1.02, 1.06, 6), lite); t.rotation.x = -Math.PI / 2; t.position.y = 0.365; t.rotation.z = Math.PI / 6; g.add(t);
  }
  if (!dark) {
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: sht, color: "#000", transparent: true, opacity: p.sh, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.set(0.12, 0.008, 0.12); g.add(sh);
  }
  const fp = new THREE.Mesh(new THREE.RingGeometry(0.78, 0.8, kind === "core" || kind === "lock" ? 6 : 4), new THREE.MeshBasicMaterial({ color: p.edge, transparent: true, opacity: dark ? 0.6 : 0.35, depthWrite: false }));
  fp.rotation.x = -Math.PI / 2; fp.rotation.z = kind === "core" || kind === "lock" ? Math.PI / 6 : Math.PI / 4; fp.position.y = 0.012; g.add(fp);
  g.scale.setScalar(big);
  return g;
}

const floorVs = `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const floorFs = `uniform vec3 uA;uniform vec3 uL;uniform vec3 uD;uniform vec3 uI;uniform vec3 uBg;uniform vec3 uCam;uniform vec3 uFoc;uniform vec3 uNd;uniform float uT;uniform float uW;uniform float uDk;uniform sampler2D tG;varying vec3 vW;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 g=vW.xz/2.;vec2 f=fract(g);vec2 fc=f-floor(f+.5);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
float ln=1.-smoothstep(.004,.014,e);
float lw=mix(.012,.035,uDk);float pl=(1.-smoothstep(lw*.4,lw,min(abs(fc.x),abs(fc.y))))*step(max(abs(fc.x),abs(fc.y)),mix(.045,.17,uDk));
vec2 f2=fract(vW.xz*2.)-.5;float sd=1.-smoothstep(.04,.075,length(f2));
float nd=length(vW.xz-uNd.xz);float pr=fract(uT*.32)*7.5;float pulse=exp(-abs(nd-pr)*5.)*(1.-pr/7.5)*uW;
vec3 c=uA*(.985+h(floor(g))*.025);
c+=(h(floor(vW.xz*60.)+floor(uT*24.))-.5)*.012*(1.-uDk);
c=mix(c,uL,ln*.6);
c=mix(c,uD,sd*(mix(.16,.45,uDk)+pulse*.9));
c=mix(c,uD,min(1.,pl*(mix(.55,1.,uDk)+pulse*.6)));
vec2 q=vec2(vW.x-vW.z,vW.x+vW.z)*.70710678/.24;vec2 ce=floor(q);vec2 cu=fract(q);
float ring=smoothstep(1.3,2.1,nd)*(1.-smoothstep(3.,5.4,nd));
float hv=h(ce+3.1);float fl=step(.88,h(ce+floor(uT*5.)));
float dens=ring*uW*mix(hv,1.-hv,fl);
float gi=floor(clamp(dens*1.15,0.,.999)*8.);
float gl=gi>0.?texture2D(tG,vec2((gi+cu.x)/8.,1.-cu.y)).a:0.;
c=mix(c,uI,gl*.42);
float fd=length(vW.xz-uFoc.xz);c*=1.-smoothstep(8.,30.,fd)*.05*(1.-uDk);
float d=length(vW-uCam);c=mix(c,uBg,smoothstep(32.,88.,d));
gl_FragColor=vec4(c,1.);}`;

const cf = { current: 0 };
const foc = { current: new THREE.Vector3() };
const vel = { current: 0 };
const hw = { current: ROUTE.map(() => 0) };

function Net({ th, mob, fr }: { th: Th; mob: boolean; fr: number }) {
  const dark = th === "dark";
  const { scene } = useThree();
  const built = useMemo(() => {
    void fr;
    const p = PAL[th];
    const sans = fam("--fh", "sans-serif");
    const mono = fam("--fm", "monospace");
    const root = new THREE.Group();
    const gt = glyphTex(mono);
    const floorM = new THREE.ShaderMaterial({
      vertexShader: floorVs, fragmentShader: floorFs,
      uniforms: {
        uA: { value: new THREE.Color(p.floor) }, uL: { value: new THREE.Color(p.line) }, uD: { value: new THREE.Color(p.dot) }, uI: { value: new THREE.Color(p.ink) },
        uBg: { value: new THREE.Color(p.bg) }, uCam: { value: new THREE.Vector3() }, uFoc: { value: new THREE.Vector3() }, uNd: { value: new THREE.Vector3() },
        uT: { value: 0 }, uW: { value: 0 }, uDk: { value: dark ? 1 : 0 }, tG: { value: gt },
      },
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), floorM);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(RP[4].x, 0, RP[4].z);
    root.add(floor);

    const mkWire = (c: THREE.Curve<THREE.Vector3>, rad: number, main: boolean) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: wireVs, fragmentShader: wireFs, transparent: true, depthWrite: false,
        uniforms: { uA: { value: new THREE.Color(main ? p.wire : p.side) }, uB: { value: new THREE.Color(p.hot) }, uC: { value: new THREE.Color(p.pk) }, uP: { value: 0 }, uT: { value: 0 }, uO: { value: 1 } },
      });
      root.add(new THREE.Mesh(new THREE.TubeGeometry(c, mob ? 40 : 72, rad, mob ? 4 : 6, false), m));
      return m;
    };
    const routeW = ROUTE.slice(1).map((_, i) => mkWire(curve(RP[i], RP[i + 1], i % 2 ? 0.18 : -0.18), 0.03, true));
    const sideW: THREE.ShaderMaterial[] = [];
    const r = rnd(3);
    DEC.forEach((d, i) => {
      sideW.push(mkWire(curve(RP[d.to], d.p, (r() - 0.5) * 0.5), 0.014, false));
      if (i % 3 === 2) sideW.push(mkWire(curve(DEC[i - 1].p, d.p, 0.2), 0.014, false));
    });

    const sht = shadowTex();
    const glassM = (k: number) => new THREE.ShaderMaterial({
      vertexShader: glassVs, fragmentShader: glassFs, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uG: { value: new THREE.Color(p.glass) }, uA: { value: p.ga }, uK: { value: k } },
    });
    const spins: THREE.Object3D[] = [];
    const nodes = ROUTE.map((h, i) => {
      const g = nodeMesh(h.kind, p, dark, glassM(i * 0.37), sht, h.kind === "core" ? 1.15 : 1.2);
      g.position.copy(RP[i]);
      root.add(g);
      const s = g.getObjectByName("spin");
      if (s) spins.push(s);
      return { g };
    });
    const dg = glassM(0.5);
    DEC.forEach((d) => {
      const g = nodeMesh(d.kind, p, dark, dg, sht, 0.85);
      g.position.copy(d.p);
      root.add(g);
    });

    const rid = RIDGE.map((o) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: ridgeVs, fragmentShader: ridgeFs,
        uniforms: { uF: { value: new THREE.Color(p.floor) }, uL: { value: new THREE.Color(dark ? "#b0581a" : "#6f7276") }, uK: { value: dark ? 0.075 : 0.028 }, uI: { value: new THREE.Color(p.ink) }, uBg: { value: new THREE.Color(p.bg) }, uT: { value: 0 }, uS: { value: 1 } },
      });
      const ms = new THREE.Mesh(ridgeGeo(o, mob), m);
      root.add(ms);
      return m;
    });

    const plates = (mob ? [] : ROUTE).map((h, i) => {
      const mk = (t: THREE.Texture, w: number, hh: number, y: number, du: number, dv: number) => {
        const m = new THREE.ShaderMaterial({
          transparent: true, depthWrite: false,
          uniforms: { map: { value: t }, uW: { value: 0 }, uO: { value: 1 } },
          vertexShader: wireVs,
          fragmentShader: `uniform sampler2D map;uniform float uW;uniform float uO;varying vec2 vUv;void main(){float e=uW*1.15;if(vUv.x>e)discard;vec4 t=texture2D(map,vUv);float s=smoothstep(.04,0.,e-vUv.x)*step(uW,.999);gl_FragColor=vec4(t.rgb,t.a*uO*min(1.,uW*2.)+s*.25);}`,
        });
        const q = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m);
        q.rotation.order = "YXZ";
        q.rotation.set(-Math.PI / 2, Math.PI / 4, 0);
        const c = uv2(h.u + du, h.v + dv);
        q.position.set(c.x, y, c.z);
        q.renderOrder = 1;
        root.add(q);
        return m;
      };
      const a = mk(plateTex(h, i, p, sans, mono), 3.6, 2.25, 0.02, 1.4, -3.6);
      const b = mob ? null : mk(sheetTex(i, p, mono), 2.0, 1.0, 1.3, -2.4, -2.6);
      return { a, b };
    });

    const ice = ICE.map((k, j) => {
      const a = RP[k], b = RP[k + 1];
      const m = a.clone().lerp(b, 0.5);
      const n = mob ? 500 : 1000;
      const pos = new Float32Array(n * 3), rs = new Float32Array(n);
      const rr = rnd(20 + j);
      for (let q = 0; q < n; q++) { pos[q * 3] = (rr() - 0.5) * 2.6; pos[q * 3 + 1] = rr() * 2.2; pos[q * 3 + 2] = (rr() - 0.5) * 0.08; rs[q] = rr(); }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      gg.setAttribute("aR", new THREE.BufferAttribute(rs, 1));
      const pm = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { uC: { value: new THREE.Color(p.ink) }, uT: { value: 0 }, uO: { value: 1 } },
        vertexShader: `attribute float aR;uniform float uT;varying float vA;void main(){vec3 q=position;q.y+=fract(aR*13.+uT*.15*(.5+aR))*.25;vA=step(.35,fract(aR*91.+floor(uT*8.+aR*20.)*.37))*(.4+.6*aR);vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.6+aR*2.2)*(12./-mv.z);}`,
        fragmentShader: `uniform vec3 uC;uniform float uO;varying float vA;void main(){gl_FragColor=vec4(uC,vA*uO);}`,
      });
      const pts = new THREE.Points(gg, pm);
      pts.position.copy(m);
      const dd = b.clone().sub(a);
      pts.rotation.y = -Math.atan2(dd.z, dd.x) + Math.PI / 2;
      root.add(pts);
      return { k, pm };
    });

    const hacks = ROUTE.map((h, i) => {
      const { g, ends } = buildTraces(RP[i], 40 + i * 7);
      const tm = new THREE.ShaderMaterial({ vertexShader: traceVs, fragmentShader: traceFs, transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color(p.ink) }, uW: { value: 0 }, uT: { value: 0 } } });
      root.add(new THREE.Mesh(g, tm));
      const rings = [1.5, 2.3].map((rad, j) => {
        const rm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: wireVs, fragmentShader: ringFs, uniforms: { uC: { value: new THREE.Color(p.ink) }, uO: { value: 0 }, uT: { value: 0 }, uDash: { value: j ? 24 : 0 } } });
        const m = new THREE.Mesh(new THREE.RingGeometry(rad, rad + (j ? 0.035 : 0.06), 72, 1), rm);
        m.rotation.x = -Math.PI / 2;
        m.position.set(RP[i].x, 0.03, RP[i].z);
        root.add(m);
        return { m, rm };
      });
      const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: wireVs, fragmentShader: beamFs, uniforms: { uC: { value: new THREE.Color(p.ink) }, uO: { value: 0 } } });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 9, 6, 1, true), bm);
      beam.position.set(RP[i].x, 4.5, RP[i].z);
      root.add(beam);
      return { tm, rings, bm, beam, ends: ends.slice(0, mob ? 3 : 6) };
    });

    if (!dark) {
      root.add(new THREE.HemisphereLight("#ffffff", "#b8babc", 1.5));
      const dl = new THREE.DirectionalLight("#ffffff", 1.6);
      dl.position.set(-6, 12, 4);
      root.add(dl);
    }
    return { root, floorM, routeW, sideW, nodes, ice, hacks, rid, plates, spins };
  }, [th, mob, dark, fr]);

  useEffect(() => {
    scene.add(built.root);
    tr.current = built.hacks.map((h) => h.ends);
    return () => {
      scene.remove(built.root);
      built.root.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mt = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((x) => {
          const u = (x as THREE.ShaderMaterial).uniforms;
          if (u) Object.values(u).forEach((v) => (v.value as THREE.Texture)?.isTexture && (v.value as THREE.Texture).dispose());
          (x as THREE.MeshBasicMaterial).map?.dispose();
          x.dispose();
        });
      });
    };
  }, [built, scene]);

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    const f = cl(cf.current, 0, ROUTE.length - 1);
    const ni = Math.round(f);
    built.floorM.uniforms.uCam.value.copy(camera.position);
    built.floorM.uniforms.uFoc.value.copy(foc.current);
    built.floorM.uniforms.uNd.value.copy(RP[ni]);
    built.floorM.uniforms.uT.value = t;
    built.floorM.uniforms.uW.value = sm(cl(1 - Math.abs(f - ni) * 1.6));
    built.routeW.forEach((m, i) => { m.uniforms.uP.value = cl(f - i); m.uniforms.uT.value = t; });
    built.sideW.forEach((m) => { m.uniforms.uT.value = t; });
    built.spins.forEach((s, i) => { s.rotation.y = t * 0.6 + i; s.position.y = 0.66 + Math.sin(t * 1.4 + i) * 0.05; });
    built.nodes.forEach((n, i) => {
      const w = cl(1 - Math.abs(f - i) * 1.6);
      n.g.position.y = Math.sin(t * 2 + i) * 0.015 * w;
    });
    built.rid.forEach((m) => { m.uniforms.uT.value = t; });
    built.ice.forEach(({ k, pm }) => {
      pm.uniforms.uT.value = t;
      pm.uniforms.uO.value = 1 - sm(cl((f - k - 0.35) * 3));
    });
    built.plates.forEach(({ a, b }, i) => {
      const w = sm(cl(1 - Math.abs(f - i) * 1.3));
      a.uniforms.uW.value = w;
      if (b) { b.uniforms.uW.value = sm(cl(w * 1.4 - 0.4)); b.uniforms.uO.value = 0.85; }
    });
    built.hacks.forEach((h, i) => {
      const w = sm(cl(1 - Math.abs(f - i) * 1.25));
      hw.current[i] = w;
      h.tm.uniforms.uW.value = w;
      h.tm.uniforms.uT.value = t;
      h.rings.forEach(({ m, rm }, j) => {
        rm.uniforms.uO.value = w * (j ? 0.6 : 0.8);
        rm.uniforms.uT.value = t;
        m.rotation.z = t * (j ? -0.25 : 0.4);
        m.scale.setScalar(0.6 + 0.4 * w);
      });
      h.bm.uniforms.uO.value = w * (0.5 + 0.5 * Math.abs(Math.sin(t * 23 + i)));
      h.beam.scale.set(1, Math.max(0.001, w), 1);
      h.beam.position.y = 4.5 * w;
    });
  });
  return null;
}

const tr = { current: [] as THREE.Vector3[][] };

function Rig({ mob }: { mob: boolean }) {
  const { camera } = useThree();
  const ms = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const t0 = useRef(-1);
  const pf = useRef(0);
  useEffect(() => {
    const mv = (e: PointerEvent) => { ms.current.tx = e.clientX / innerWidth - 0.5; ms.current.ty = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", mv);
    return () => removeEventListener("pointermove", mv);
  }, []);
  useFrame(({ clock }, dt) => {
    if (t0.current < 0) t0.current = clock.elapsedTime;
    const intro = st.reduce ? 1 : sm(cl((clock.elapsedTime - t0.current) / 2.6));
    const bs = st.bs;
    const fb = cl(st.f, 0, bs.length - 1);
    const i = Math.floor(fb);
    const a = IDX[bs[i]] ?? 0;
    const b = IDX[bs[Math.min(bs.length - 1, i + 1)]] ?? a;
    const tg = a + (b - a) * sm(fb - i);
    const k = st.reduce ? 1 : 1 - Math.exp(-dt * 3);
    cf.current += (tg - cf.current) * k;
    vel.current += (Math.abs(cf.current - pf.current) / Math.max(dt, 0.001) - vel.current) * Math.min(1, dt * 8);
    pf.current = cf.current;
    const f = cf.current;
    const j = Math.min(ROUTE.length - 2, Math.floor(f));
    const u = sm(cl(f - j));
    const A = ROUTE[j], B = ROUTE[j + 1];
    const pos = RP[j].clone().lerp(RP[j + 1], u);
    const d = A.d + (B.d - A.d) * u;
    const side = A.side + (B.side - A.side) * u;
    foc.current.copy(pos);
    const right = new THREE.Vector3(S2, 0, -S2);
    const fwd = new THREE.Vector3(S2, 0, S2);
    const look = pos.clone();
    if (mob) look.add(fwd.clone().multiplyScalar(d * 0.2));
    else look.add(right.clone().multiplyScalar(-d * 0.24 * side));
    const m = ms.current;
    m.x += (m.tx - m.x) * Math.min(1, dt * 2);
    m.y += (m.ty - m.y) * Math.min(1, dt * 2);
    const dir = new THREE.Vector3(1, 1.3, 1).normalize();
    const dd = d * (mob ? 1.45 : 1) * (1 + (1 - intro) * 0.9);
    const cam = look.clone().add(dir.multiplyScalar(dd)).add(right.multiplyScalar(m.x * 0.6)).add(new THREE.Vector3(0, -m.y * 0.4 + (1 - intro) * 4, 0));
    camera.position.copy(cam);
    camera.lookAt(look);
  });
  return null;
}

const pVs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const pFs = `uniform sampler2D tD;uniform vec2 uRes;uniform float uS;uniform float uDk;uniform float uT;uniform float uFy;uniform float uB;uniform float uG;varying vec2 vUv;
float bay(vec2 p){int x=int(mod(p.x,4.)),y=int(mod(p.y,4.));int i=x+y*4;
float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (m[i]+.5)/16.;}
float h(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 tap(vec2 uv,vec2 o){return vec3(texture2D(tD,uv+o).r,texture2D(tD,uv).g,texture2D(tD,uv-o).b);}
void main(){vec2 uv=vUv;float band=floor(uv.y*28.+floor(uT*18.)*7.);float g=step(.82,h(band))*uS;uv.x+=(h(band+3.)-.5)*.06*g;
vec2 dc=vUv-.5;vec2 o=vec2(uS*.012,0.)+dc*.0018*(1.-uDk);
vec3 c;float r=smoothstep(.12,.6,abs(vUv.y-uFy))*uB;
if(r>.4){c=vec3(0.);for(int i=0;i<12;i++){float fi=float(i);float a=fi*2.39996;float rr=r*sqrt((fi+.5)/12.);c+=tap(uv+vec2(cos(a),sin(a))*rr/uRes,o);}c/=12.;}else c=tap(uv,o);
if(uDk>.5){float l=dot(c,vec3(.299,.587,.114));l=smoothstep(.03,.5,l);vec2 px=floor(vUv*uRes);c=mix(vec3(0.),vec3(1.,.549,.18),step(bay(px),l));}
else{c*=1.-.16*pow(clamp(length(dc*vec2(1.,.8))*1.35,0.,1.),2.2);c+=(h2(vUv*uRes+fract(uT*7.)*91.)-.5)*uG;}
gl_FragColor=vec4(c,1.);}`;

function Post({ dark, mob }: { dark: boolean; mob: boolean }) {
  const { gl, size, scene, camera } = useThree();
  const rt = useMemo(() => new THREE.WebGLRenderTarget(4, 4, { samples: dark ? 0 : 4 }), [dark]);
  const q = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      vertexShader: pVs, fragmentShader: pFs, depthTest: false, depthWrite: false,
      uniforms: { tD: { value: rt.texture }, uRes: { value: new THREE.Vector2() }, uS: { value: 0 }, uDk: { value: 0 }, uT: { value: 0 }, uFy: { value: 0.5 }, uB: { value: 0 }, uG: { value: 0 } },
    });
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
    return { s, m, c: new THREE.Camera() };
  }, [rt]);
  const pv = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => () => rt.dispose(), [rt]);
  useFrame(({ clock }) => {
    const glitch = mob || st.reduce ? 0 : cl((vel.current - 0.35) * 0.9);
    const dpr = gl.getPixelRatio();
    const w = dark ? Math.max(1, Math.floor(size.width / 3)) : Math.floor(size.width * dpr);
    const h = dark ? Math.max(1, Math.floor(size.height / 3)) : Math.floor(size.height * dpr);
    if (rt.width !== w || rt.height !== h) {
      rt.setSize(w, h);
      rt.texture.minFilter = rt.texture.magFilter = dark ? THREE.NearestFilter : THREE.LinearFilter;
    }
    pv.copy(RP[Math.round(cl(cf.current, 0, ROUTE.length - 1))]).setY(0.6).project(camera);
    const u = q.m.uniforms;
    u.uRes.value.set(w, h);
    u.uS.value = glitch;
    u.uDk.value = dark ? 1 : 0;
    u.uT.value = clock.elapsedTime;
    u.uFy.value += (cl(pv.y * 0.5 + 0.5, 0.25, 0.75) - u.uFy.value) * 0.08;
    u.uB.value = dark ? 0 : (mob ? 2.5 : 4.5) * dpr;
    u.uG.value = dark ? 0 : 0.045;
    gl.setRenderTarget(rt);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(q.s, q.c);
  }, 1);
  return null;
}

function Ann({ th, mob, cv, fr }: { th: Th; mob: boolean; cv: React.RefObject<HTMLCanvasElement | null>; fr: number }) {
  const { size } = useThree();
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const font = useMemo(() => { void fr; void th; return fam("--fs", "monospace"); }, [th, fr]);
  useFrame(({ camera, clock }) => {
    const c = cv.current;
    if (!c) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = size.width, H = size.height;
    const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    const x = c.getContext("2d")!;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    const p = PAL[th];
    const t = clock.elapsedTime;
    const f = cl(cf.current, 0, ROUTE.length - 1);
    const tick = Math.floor(t * 6);
    const pj = (v: THREE.Vector3) => { tmp.copy(v).project(camera); return [(tmp.x * 0.5 + 0.5) * W, (-tmp.y * 0.5 + 0.5) * H, tmp.z] as const; };
    const bb = (o: THREE.Vector3, k: Kind, s: number) => {
      const [r, hh] = BOX[k];
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const dx of [-r, r]) for (const dz of [-r, r]) for (const dy of [0, hh]) {
        tmp.set(o.x + dx * s, dy * s, o.z + dz * s).project(camera);
        const sx = (tmp.x * 0.5 + 0.5) * W, sy = (-tmp.y * 0.5 + 0.5) * H;
        x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy);
      }
      return [x0, y0, x1, y1];
    };
    const fade = (sx: number) => (mob ? 1 : 0.15 + 0.85 * sm(cl((sx / W - 0.3) / 0.18)));
    const on = (sx: number, sy: number) => sx > -80 && sx < W + 80 && sy > -80 && sy < H + 80;
    const brk = (x0: number, y0: number, x1: number, y1: number, L: number) => {
      x.beginPath();
      x.moveTo(x0, y0 + L); x.lineTo(x0, y0); x.lineTo(x0 + L, y0);
      x.moveTo(x1 - L, y0); x.lineTo(x1, y0); x.lineTo(x1, y0 + L);
      x.moveTo(x1, y1 - L); x.lineTo(x1, y1); x.lineTo(x1 - L, y1);
      x.moveTo(x0 + L, y1); x.lineTo(x0, y1); x.lineTo(x0, y1 - L);
      x.stroke();
    };
    x.lineCap = "square";
    x.textBaseline = "alphabetic";
    const ink = p.ink;
    const sub2 = th === "dark" ? p.dim : "#5d6063";

    const act = Math.round(f);
    const ac = bb(RP[act], ROUTE[act].kind, ROUTE[act].kind === "core" ? 1.15 : 1.2);
    const acx = (ac[0] + ac[2]) / 2, acy = (ac[1] + ac[3]) / 2;
    const aw = hw.current[act] ?? 0;

    DEC.forEach((d, i) => {
      const a = cl(1 - Math.abs(f - d.to) * 1.1);
      if (a < 0.03 || (mob && i % 3 === 2)) return;
      const [x0, y0, x1, y1] = bb(d.p, d.kind, 0.85);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      if (!on(cx, cy)) return;
      const al = a * fade(cx);
      x.globalAlpha = al * 0.55;
      x.strokeStyle = ink; x.lineWidth = 1;
      if (d.to === act && aw > 0.2) {
        x.setLineDash([2, 3]);
        x.beginPath(); x.moveTo(acx, acy); x.lineTo(cx, cy); x.stroke();
        x.setLineDash([]);
      }
      x.globalAlpha = al * 0.8;
      x.strokeRect(Math.round(x0 - 4) + 0.5, Math.round(y0 - 4) + 0.5, Math.round(x1 - x0 + 8), Math.round(y1 - y0 + 8));
      const lx = x1 + 18, ly = y0 - 10;
      x.beginPath(); x.moveTo(x1 + 4, y0 + 4); x.lineTo(lx, ly + 6); x.stroke();
      x.beginPath(); x.arc(x1 + 4, y0 + 4, 2, 0, 7); x.fill();
      const txt = (d.num + Math.sin(tick * 0.7 + i) * 0.003).toFixed(4);
      x.font = `500 10px ${font}`;
      const tw = x.measureText(txt).width;
      x.fillStyle = th === "dark" ? "#000" : "rgba(246,247,247,.85)";
      x.fillRect(lx, ly - 2, tw + 12, 16);
      x.strokeRect(lx + 0.5, ly - 1.5, tw + 11, 15);
      x.fillStyle = ink; x.fillText(txt, lx + 6, ly + 10);
      x.fillStyle = sub2; x.globalAlpha = al * 0.7;
      x.fillText(d.tag, x0 - 2, y1 + 18);
    });

    ROUTE.forEach((h, i) => {
      const s = h.kind === "core" ? 1.15 : 1.2;
      const [x0, y0, x1, y1] = bb(RP[i], h.kind, s);
      const cx = (x0 + x1) / 2;
      if (!on(cx, (y0 + y1) / 2)) return;
      const vis = cl(1 - Math.abs(f - i) * 0.4);
      if (vis <= 0) return;
      const al = (i === act ? 1 : fade(cx)) * (0.35 + 0.65 * vis);
      x.globalAlpha = al;
      const hy = y0 - 26, hr = 13;
      x.beginPath();
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * Math.PI) / 3; x.lineTo(cx + Math.cos(a) * hr, hy + Math.sin(a) * hr); }
      x.closePath();
      x.fillStyle = th === "dark" ? "#000" : p.inv; x.fill();
      x.strokeStyle = ink; x.lineWidth = 1.5; x.stroke();
      x.fillStyle = ink; x.font = `700 11px ${font}`; x.textAlign = "center"; x.fillText(h.code, cx, hy + 4);
      x.textAlign = "left";
      x.beginPath(); x.moveTo(cx, hy + hr); x.lineTo(cx, y0 - 2); x.lineWidth = 1; x.stroke();
    });

    const w = aw;
    if (w > 0.02) {
      const h = ROUTE[act];
      const pad = (1 - w) * 46 + 10;
      const x0 = ac[0] - pad, y0 = ac[1] - pad - 4, x1 = ac[2] + pad, y1 = ac[3] + pad;
      const cx = acx, cy = (y0 + y1) / 2;
      x.globalAlpha = w;
      x.strokeStyle = ink; x.lineWidth = 1.5;
      brk(Math.round(x0) + 0.5, Math.round(y0) + 0.5, Math.round(x1) + 0.5, Math.round(y1) + 0.5, 12);
      x.lineWidth = 1;
      x.globalAlpha = w * 0.35;
      x.strokeRect(Math.round(x0) + 0.5, Math.round(y0) + 0.5, Math.round(x1 - x0), Math.round(y1 - y0));
      x.globalAlpha = w * 0.9;
      const ext = 18 + 26 * w;
      x.beginPath();
      x.moveTo(cx - ext, cy); x.lineTo(cx - 6, cy); x.moveTo(cx + 6, cy); x.lineTo(cx + ext, cy);
      x.moveTo(cx, cy - ext); x.lineTo(cx, cy - 6); x.moveTo(cx, cy + 6); x.lineTo(cx, cy + ext);
      x.stroke();
      x.fillStyle = ink; x.fillRect(cx - 1.5, cy - 1.5, 3, 3);
      x.globalAlpha = w;
      x.font = `700 13px ${font}`;
      x.fillText(String(act + 1), x1 + 8, y0 + 12);
      x.font = `500 11px ${font}`;
      x.globalAlpha = w * 0.75;
      x.fillText(String(Math.round(cx)), x1 + 8, y0 + 28);
      x.fillText(String(Math.round(cy)), x1 + 8, y0 + 42);
      x.globalAlpha = w;
      const lab = `${h.nm}  75/75`;
      x.font = `700 11px ${font}`;
      const tw = x.measureText(lab).width;
      x.fillStyle = ink; x.fillRect(Math.round(x0), Math.round(y1) + 8, tw + 16, 20);
      x.fillStyle = th === "dark" ? "#000" : p.inv; x.fillText(lab, Math.round(x0) + 8, Math.round(y1) + 22);
      x.fillStyle = ink; x.font = `500 10px ${font}`;
      x.globalAlpha = w * 0.7;
      x.fillText(`p=${(0.9 + ((act * 37) % 9) / 100).toFixed(2)}  ${FILE[h.id]}`, Math.round(x0), Math.round(y1) + 42);
      const ends = tr.current[act] || [];
      x.font = `500 10px ${font}`;
      ends.forEach((e, j) => {
        const [sx, sy] = pj(e);
        if (!on(sx, sy)) return;
        x.globalAlpha = cl(w * 2 - 1 - j * 0.05) * (0.55 + 0.25 * Math.sin(t * 9 + j)) * fade(sx);
        x.fillStyle = sub2;
        x.fillText(`0x${(0xd5e7a0 + act * 4099 + j * 977 + (tick % 7)).toString(16)}`, sx + 8, sy + 3);
      });
    }

    ICE.forEach((k) => {
      const o = 1 - sm(cl((f - k - 0.35) * 3));
      if (o < 0.02 || Math.abs(f - k - 0.5) > 1.4) return;
      const m = RP[k].clone().lerp(RP[k + 1], 0.5);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const dy of [0, 2.4]) for (const dx of [-1.3, 1.3]) {
        const [sx, sy] = pj(new THREE.Vector3(m.x + dx * S2, dy, m.z + dx * S2));
        x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy);
      }
      if (!on((x0 + x1) / 2, (y0 + y1) / 2)) return;
      x.globalAlpha = o * 0.8 * fade((x0 + x1) / 2);
      x.strokeStyle = ink; x.lineWidth = 1;
      x.setLineDash([4, 4]);
      x.strokeRect(Math.round(x0) + 0.5, Math.round(y0) + 0.5, Math.round(x1 - x0), Math.round(y1 - y0));
      x.setLineDash([]);
      x.font = `700 10px ${font}`;
      const lab = "ICE_WALL";
      const tw = x.measureText(lab).width;
      x.fillStyle = ink; x.fillRect(Math.round(x0), Math.round(y0) - 18, tw + 12, 16);
      x.fillStyle = th === "dark" ? "#000" : p.inv; x.fillText(lab, Math.round(x0) + 6, Math.round(y0) - 6);
      x.fillStyle = ink; x.font = `500 10px ${font}`;
      x.fillText(`${Math.round(o * 100)}%`, Math.round(x0) + tw + 18, Math.round(y0) - 6);
    });
    x.globalAlpha = 1;
  }, 2);
  return null;
}

function Wake() {
  const { invalidate } = useThree();
  useEffect(() => {
    if (!st.reduce) return;
    const go = () => invalidate();
    addEventListener("scroll", go, { passive: true });
    const off = sub(go);
    return () => { removeEventListener("scroll", go); off(); };
  }, [invalidate]);
  return null;
}

function Scene({ th, mob, cv, fr }: { th: Th; mob: boolean; cv: React.RefObject<HTMLCanvasElement | null>; fr: number }) {
  const { scene, invalidate } = useThree();
  useEffect(() => {
    scene.background = new THREE.Color(PAL[th].bg);
    invalidate();
  }, [th, scene, invalidate]);
  return (
    <>
      <Net th={th} mob={mob} fr={fr} />
      <Rig mob={mob} />
      <Post dark={th === "dark"} mob={mob} />
      <Ann th={th} mob={mob} cv={cv} fr={fr} />
      <Wake />
    </>
  );
}

export default function World() {
  const [th, setTh] = useState<Th>("light");
  const [mob, setMob] = useState(false);
  const [red, setRed] = useState(false);
  const [fr, setFr] = useState(0);
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const read = () => setTh(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const rq = matchMedia("(prefers-reduced-motion: reduce)");
    setMob(matchMedia("(max-width: 900px)").matches);
    setRed(rq.matches);
    st.reduce = rq.matches;
    document.fonts?.ready.then(() => setFr(1));
    return () => mo.disconnect();
  }, []);
  return (
    <div className="gl" aria-hidden="true">
      <Canvas
        frameloop={red ? "demand" : "always"}
        dpr={[1, mob ? 1.25 : 1.75]}
        camera={{ fov: 30, near: 0.5, far: 200, position: [12, 14, 12] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1; document.documentElement.dataset.gl = "ready"; }}
      >
        <Scene th={th} mob={mob} cv={cv} fr={fr} />
      </Canvas>
      <canvas ref={cv} className="gl-o" />
    </div>
  );
}
