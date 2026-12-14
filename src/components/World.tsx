"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { st, sub } from "@/lib/st";

type Th = "light" | "dark";
type V3 = THREE.Vector3;
type An = { o: THREE.Object3D; p: V3; t: string; v: string };
type Sh = { uR: { value: number }; uY0: { value: number }; uY1: { value: number }; uFl: { value: number } };
type Spec = { o: THREE.Group; sh: Sh; a: An[]; file: string; lore: [string, string]; tick: (t: number) => void; rot: [number, number]; box: V3; ex: { w: THREE.Group; d: V3 }[]; pm: THREE.ShaderMaterial; md: number; sc: number };

const IDS = ["hero", "s0", "s1", "s2", "s3", "steps", "work", "revs", "contact"];
const IDX: Record<string, number> = Object.fromEntries(IDS.map((r, i) => [r, i]));
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const sm = (t: number) => t * t * (3 - 2 * t);
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

const xVs = `varying vec3 vN;varying vec3 vV;varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vY=w.y;vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`;
const xFs = `uniform float uK;uniform float uR;uniform float uY0;uniform float uY1;uniform float uFl;varying vec3 vN;varying vec3 vV;varying float vY;
void main(){float cut=mix(uY0-.05,uY1+.05,uR);if(vY>cut)discard;float fr=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6);
float band=exp(-abs(vY-cut)*18.)*step(uR,.995);
float a=uFl>.5?pow(fr,2.4)*1.25*min(uK,1.3):(.03+fr*.52)*uK;
gl_FragColor=vec4(vec3(.92,.95,1.)*a+vec3(band*.75),1.);}`;
const lVs = `varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}`;
const lFs = `uniform float uO;uniform float uR;uniform float uY0;uniform float uY1;varying float vY;void main(){float cut=mix(uY0-.05,uY1+.05,uR);if(vY>cut)discard;gl_FragColor=vec4(vec3(uO),1.);}`;

function kit(fl: boolean) {
  const sh: Sh = { uR: { value: 0 }, uY0: { value: -2 }, uY1: { value: 2 }, uFl: { value: fl ? 1 : 0 } };
  const mm = new Map<number, THREE.ShaderMaterial>();
  const lm = new Map<number, THREE.ShaderMaterial>();
  const xm = (k: number) => {
    if (!mm.has(k)) mm.set(k, new THREE.ShaderMaterial({ vertexShader: xVs, fragmentShader: xFs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...sh, uK: { value: k } } }));
    return mm.get(k)!;
  };
  const em = (o: number) => {
    const q = fl ? 1 : o;
    if (!lm.has(q)) lm.set(q, new THREE.ShaderMaterial({ vertexShader: lVs, fragmentShader: lFs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...sh, uO: { value: q } } }));
    return lm.get(q)!;
  };
  const g = new THREE.Group();
  const a: An[] = [];
  const add = (geo: THREE.BufferGeometry, pos: number[], k = 1, e = 0.16, rot?: number[], par: THREE.Object3D = g) => {
    const m = new THREE.Mesh(geo, xm(k));
    m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (e) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), em(e)));
    par.add(m);
    return m;
  };
  const wire = (geo: THREE.BufferGeometry, pos: number[], o = 0.3, par: THREE.Object3D = g) => {
    const l = new THREE.LineSegments(new THREE.WireframeGeometry(geo), em(o));
    l.position.set(pos[0], pos[1], pos[2]);
    par.add(l);
    return l;
  };
  const an = (o: THREE.Object3D, p: number[], t: string, v: string) => { a.push({ o, p: v3(p[0], p[1], p[2]), t, v }); };
  return { sh, g, a, add, wire, an, em };
}
type Kit = ReturnType<typeof kit>;

const rb = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r);
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt: number, rbm: number, h: number, s = 28) => new THREE.CylinderGeometry(rt, rbm, h, s);
const helix = (r: number, h: number, n: number, tr: number) => {
  const pts: V3[] = [];
  for (let i = 0; i <= n * 32; i++) { const q = (i / 32) * TAU; pts.push(v3(Math.cos(q) * r, (h * i) / (n * 32), Math.sin(q) * r)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 32, tr, 5);
};
const tube = (pts: number[][], r: number, seg = 48) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => v3(q[0], q[1], q[2]))), seg, r, 8);

const leaf = (L: number, w: number, d = 0.018) => {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.quadraticCurveTo(w, L * 0.35, w * 0.35, L * 0.92); s.lineTo(0, L); s.quadraticCurveTo(-w * 0.6, L * 0.4, 0, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 });
  geo.translate(0, 0, -d / 2);
  return geo;
};
const star = (ro: number, ri: number, d: number, n = 5) => {
  const s = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) { const q = (i / (n * 2)) * TAU + Math.PI / 2; const r = i % 2 ? ri : ro; i ? s.lineTo(Math.cos(q) * r, Math.sin(q) * r) : s.moveTo(Math.cos(q) * r, Math.sin(q) * r); }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: d * 0.5, bevelSize: ro * 0.06, bevelSegments: 2 });
  geo.translate(0, 0, -d / 2);
  return geo;
};

function mkBlade(k: Kit) {
  const { add, an, g } = k;
  const sw = new THREE.Group(); g.add(sw);
  const bs = new THREE.Shape();
  bs.moveTo(-0.15, 0); bs.lineTo(0.15, 0); bs.lineTo(0.12, -2.55); bs.lineTo(0, -3.1); bs.lineTo(-0.12, -2.55); bs.closePath();
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 1 });
  bg.translate(0, 0, -0.01);
  const bl = add(bg, [0, 0, 0], 0.85, 0.3, undefined, sw);
  add(box(0.035, 2.3, 0.1), [0, -1.25, 0], 2, 0.3, undefined, sw);
  for (let i = 0; i < 5; i++) add(box(0.08, 0.02, 0.11), [0, -0.35 - i * 0.18, 0], 2.2, 0, undefined, sw);
  const gd = add(rb(0.9, 0.13, 0.2, 0.04), [0, 0.06, 0], 1.1, 0.3, undefined, sw);
  for (const s of [-1, 1]) add(tube([[s * 0.42, 0.06, 0], [s * 0.62, 0.14, 0], [s * 0.76, 0.34, 0], [s * 0.74, 0.52, 0]], 0.045, 24), [0, 0, 0], 1.3, 0, undefined, sw);
  add(new THREE.OctahedronGeometry(0.11), [0, 0.06, 0.12], 2.2, 0.35, undefined, sw);
  const gp = add(cyl(0.07, 0.075, 0.66, 16), [0, 0.46, 0], 1, 0.22, undefined, sw);
  add(helix(0.085, 0.6, 8, 0.012), [0, 0.15, 0], 2, 0, undefined, sw);
  const pm = add(new THREE.OctahedronGeometry(0.14), [0, 0.92, 0], 1.6, 0.3, undefined, sw);
  const hl = new THREE.Group(); hl.position.set(0, 1.3, 0); hl.rotation.x = Math.PI / 2 - 0.5; g.add(hl);
  const ho = add(new THREE.TorusGeometry(0.55, 0.045, 10, 72), [0, 0, 0], 1.7, 0, undefined, hl);
  add(new THREE.TorusGeometry(0.45, 0.007, 4, 72), [0, 0, 0], 2.2, 0, undefined, hl);
  for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU; add(box(0.02, 0.02, 0.1), [Math.cos(q) * 0.5, Math.sin(q) * 0.5, 0], 2.4, 0, [0, 0, q], hl); }
  const wings: THREE.Group[] = [];
  const fs: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(s * 0.14, 0.12, -0.16); g.add(w); wings.push(w);
    const arm: number[][] = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; arm.push([s * (0.1 + 1.15 * u), 0.05 + 1.1 * u - 0.25 * u * u, -0.05 * u]); }
    add(tube(arm, 0.035, 32), [0, 0, 0], 1.4, 0, undefined, w);
    for (let i = 0; i < 11; i++) {
      const u = i / 10;
      const p = arm[Math.round(u * 8)];
      const th = (-1.45 + u * 2.4) * 1;
      const L = 0.55 + Math.sin(u * Math.PI * 0.85) * 0.75 + u * 0.35;
      const m = add(leaf(L, 0.13), [p[0], p[1], p[2] - 0.02 - i * 0.004], 0.75, 0.2, [0, 0, s > 0 ? th - Math.PI / 2 : Math.PI / 2 - th], w);
      if (s > 0) fs.push(m);
    }
    for (let i = 0; i < 7; i++) {
      const u = 0.08 + i / 8;
      const p = arm[Math.round(u * 8)];
      const th = -1.2 + u * 1.6;
      add(leaf(0.42, 0.1), [p[0], p[1] + 0.02, p[2] + 0.04], 1.1, 0.22, [0, 0, s > 0 ? th - Math.PI / 2 : Math.PI / 2 - th], w);
    }
  }
  an(ho, [0.55, 0, 0], "halo", "support");
  an(bl, [0, -2.9, 0], "edge", "frontend");
  an(gd, [-0.4, 0, 0], "guard", "security");
  an(gp, [0, 0.1, 0.08], "hilt", "backend");
  an(fs[9], [0, 0.6, 0], "wings", "deploy");
  an(pm, [0, 0.1, 0], "core", "clean code");
  return (t: number) => {
    const f = Math.sin(t * 0.9) * 0.16;
    wings[0].rotation.set(0, 0.12 - f * 0.6, -f * 0.5);
    wings[1].rotation.set(0, -0.12 + f * 0.6, f * 0.5);
    hl.rotation.z = t * 0.4;
    sw.position.y = Math.sin(t * 0.6) * 0.04;
  };
}

function mkWeb(k: Kit) {
  const { add, an, g } = k;
  const L: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) { const q = new THREE.Group(); q.position.z = i * 0.34; g.add(q); L.push(q); }
  const fr = add(rb(3, 2, 0.05, 0.06), [0, 0, 0], 0.6, 0.22, undefined, L[0]);
  add(box(3, 0.22, 0.06), [0, 0.89, 0.01], 0.9, 0.22, undefined, L[0]);
  for (let i = 0; i < 3; i++) add(cyl(0.04, 0.04, 0.04, 12), [-1.35 + i * 0.13, 0.89, 0.05], 2, 0, [Math.PI / 2, 0, 0], L[0]);
  const url = add(rb(1.4, 0.11, 0.03, 0.04), [0.1, 0.89, 0.05], 1.4, 0.3, undefined, L[0]);
  const nav = add(box(2.7, 0.12, 0.03), [0, 0.6, 0], 1.3, 0.3, undefined, L[1]);
  for (let i = 0; i < 4; i++) add(box(0.26, 0.05, 0.04), [0.4 + i * 0.32, 0.6, 0.02], 2, 0.3, undefined, L[1]);
  const hero = add(box(1.6, 0.62, 0.03), [-0.5, 0.12, 0], 1.1, 0.3, undefined, L[1]);
  add(box(0.9, 0.08, 0.04), [-0.85, 0.28, 0.02], 2, 0.3, undefined, L[1]);
  add(box(0.6, 0.06, 0.04), [-1.0, 0.12, 0.02], 1.8, 0.3, undefined, L[1]);
  const img = add(box(0.9, 0.62, 0.03), [0.85, 0.12, 0], 0.9, 0.3, undefined, L[1]);
  add(new THREE.TorusGeometry(0.16, 0.012, 4, 30), [0.85, 0.12, 0.03], 2, 0, undefined, L[1]);
  const cards: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    cards.push(add(rb(0.8, 0.62, 0.04, 0.04), [-0.9 + i * 0.9, -0.55, 0], 1.0, 0.3, undefined, L[2]));
    add(box(0.6, 0.22, 0.04), [-0.9 + i * 0.9, -0.45, 0.02], 1.6, 0.25, undefined, L[2]);
    add(box(0.5, 0.04, 0.04), [-0.95 + i * 0.9, -0.68, 0.02], 2, 0, undefined, L[2]);
  }
  const btn = add(rb(0.62, 0.2, 0.06, 0.08), [-1.0, -0.15, 0], 1.8, 0.35, undefined, L[3]);
  const cart = add(rb(0.36, 0.3, 0.08, 0.05), [1.2, 0.6, 0], 1.6, 0.35, undefined, L[3]);
  add(new THREE.TorusGeometry(0.05, 0.015, 6, 16), [1.12, 0.42, 0], 2, 0, undefined, L[3]);
  add(new THREE.TorusGeometry(0.05, 0.015, 6, 16), [1.28, 0.42, 0], 2, 0, undefined, L[3]);
  const cs = new THREE.Shape();
  cs.moveTo(0, 0); cs.lineTo(0, -0.42); cs.lineTo(0.1, -0.32); cs.lineTo(0.18, -0.5); cs.lineTo(0.24, -0.47); cs.lineTo(0.16, -0.3); cs.lineTo(0.3, -0.3); cs.closePath();
  const cur = new THREE.Group(); cur.position.set(-0.6, -0.05, 0); L[4].add(cur);
  const cm = add(new THREE.ExtrudeGeometry(cs, { depth: 0.04, bevelEnabled: false }), [0, 0, 0], 2.2, 0.4, undefined, cur);
  an(url, [0.7, 0, 0], "domain", "yours");
  an(hero, [-0.8, 0.3, 0], "hero", "first paint");
  an(cards[2], [0.4, 0.31, 0], "grid", "responsive");
  an(btn, [0.31, 0, 0], "button", "checkout");
  an(cm, [0, 0, 0], "cursor", "hover states");
  an(cart, [0, 0.15, 0], "cart", "payments");
  an(nav, [-1.35, 0, 0], "nav", "editable");
  an(img, [0.45, -0.31, 0], "media", "webp");
  an(fr, [1.5, -1, 0], "viewport", "any screen");
  return (t: number) => {
    L.forEach((q, i) => { q.position.z = i * (0.3 + 0.12 * Math.sin(t * 0.7)); });
    cur.position.set(-0.6 + Math.sin(t * 0.8) * 0.9, -0.05 + Math.sin(t * 1.3) * 0.35, 0);
  };
}

function mkDash(k: Kit) {
  const { add, an, g } = k;
  const base = add(rb(3.2, 0.08, 2.2, 0.03), [0, 0, 0], 0.55, 0.2);
  const bars: THREE.Group[] = [];
  const bh = [0.5, 0.9, 0.7, 1.3, 1.0, 1.6];
  for (let i = 0; i < 6; i++) {
    const q = new THREE.Group(); q.position.set(-1.35 + i * 0.26, 0.04, -0.3); g.add(q); bars.push(q);
    add(box(0.18, 1, 0.18), [0, 0.5, 0], 1.0, 0.3, undefined, q);
  }
  const ga = new THREE.Group(); ga.position.set(0.85, 0.75, -0.45); g.add(ga);
  const gr = add(new THREE.TorusGeometry(0.55, 0.06, 8, 60), [0, 0, 0], 0.5, 0, undefined, ga);
  const arc = add(new THREE.TorusGeometry(0.55, 0.09, 8, 60, TAU * 0.72), [0, 0, 0], 1.6, 0, [0, 0, Math.PI / 2], ga);
  add(new THREE.TorusGeometry(0.38, 0.008, 4, 60), [0, 0, 0], 2, 0, undefined, ga);
  const ndl = new THREE.Group(); ga.add(ndl);
  add(box(0.05, 0.4, 0.03), [0, 0.2, 0.05], 2.2, 0.3, undefined, ndl);
  const ln: number[][] = [];
  for (let i = 0; i <= 10; i++) ln.push([-1.4 + i * 0.28, 1.7 + Math.sin(i * 0.9) * 0.18 + i * 0.05, -0.85]);
  const tr = add(tube(ln, 0.02, 60), [0, 0, 0], 2, 0);
  for (const p of ln) if (Math.round((p[0] + 1.4) / 0.28) % 2 === 0) add(new THREE.OctahedronGeometry(0.05), p, 2.4, 0);
  add(box(3, 0.9, 0.02), [0, 1.75, -0.9], 0.35, 0.14);
  const rows: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    rows.push(add(box(1.3, 0.04, 0.16), [0.75, 0.07, 0.25 + i * 0.2], 1.1, 0.25));
    add(box(0.12, 0.05, 0.08), [0.2, 0.09, 0.25 + i * 0.2], 2, 0.3);
    add(box(0.26, 0.05, 0.06), [1.25, 0.09, 0.25 + i * 0.2], 1.7, 0.3);
  }
  const tg = new THREE.Group(); tg.position.set(-1.0, 0.1, 0.65); g.add(tg);
  const tgb = add(rb(0.5, 0.1, 0.24, 0.05), [0, 0, 0], 1.1, 0.3, undefined, tg);
  const knob = add(cyl(0.09, 0.09, 0.12, 20), [0.12, 0.04, 0], 2, 0.3, undefined, tg);
  an(bars[5], [0, 1.6, 0], "sales", "live");
  an(arc, [0, 0.55, 0], "goal", "72%");
  an(tr, [1.3, 2.1, -0.85], "trend", "weekly");
  an(rows[4], [0.65, 0, 0], "orders", "admin");
  an(tgb, [-0.25, 0, 0], "access", "roles");
  an(base, [-1.6, 0, 1.1], "panel", "yours to run");
  an(gr, [-0.55, 0, 0], "uptime", "monitored");
  return (t: number) => {
    bars.forEach((q, i) => { q.scale.y = bh[i] * (0.75 + 0.25 * Math.sin(t * 1.1 + i * 0.9)); });
    ndl.rotation.z = -0.6 + Math.sin(t * 0.7) * 0.9;
    knob.position.x = 0.12 * (Math.sin(t * 0.9) > 0 ? 1 : -1);
  };
}

function mkChip(k: Kit) {
  const { add, an, g } = k;
  const sub = add(rb(2.6, 0.12, 2.6, 0.05), [0, 0, 0], 0.55, 0.2);
  const die = add(box(1.2, 0.1, 1.2), [0, 0.11, 0], 1.0, 0.3);
  const lid = add(rb(1.5, 0.08, 1.5, 0.04), [0, 0.42, 0], 0.5, 0.25);
  const cores: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) cores.push(add(box(0.22, 0.06, 0.22), [-0.39 + i * 0.26, 0.19, -0.39 + j * 0.26], 1.4, 0.25));
  const pins: THREE.Mesh[] = [];
  for (let s = 0; s < 4; s++) for (let i = 0; i < 10; i++) {
    const a = s * (Math.PI / 2), u = -1.08 + i * 0.24;
    const x = Math.cos(a) * 1.42 - Math.sin(a) * u, z = Math.sin(a) * 1.42 + Math.cos(a) * u;
    pins.push(add(box(0.08, 0.04, 0.26), [x, -0.05, z], 1.6, 0.25, [0, a + Math.PI / 2, 0]));
  }
  const trc: THREE.Mesh[] = [];
  const pts: V3[][] = [];
  for (let s = 0; s < 4; s++) for (let i = 1; i < 10; i += 2) {
    const a = s * (Math.PI / 2), u = -1.08 + i * 0.24, w = u * 0.45;
    const P = [[0.62, w], [0.9, w], [1.05, u], [1.28, u]].map(([r, q]) => [Math.cos(a) * r - Math.sin(a) * q, 0.07, Math.sin(a) * r + Math.cos(a) * q]);
    trc.push(add(tube(P, 0.012, 12), [0, 0, 0], 2, 0));
    pts.push(P.map((q) => v3(q[0], q[1] + 0.02, q[2])));
  }
  const dots: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) dots.push(add(new THREE.OctahedronGeometry(0.035), [0, 0, 0], 3, 0));
  an(cores[5], [0, 0.03, 0], "core", "agents");
  an(lid, [0.75, 0, 0.75], "mcp", "165+ tools");
  an(trc[3], [0, 0, 0], "bus", "rest api");
  an(pins[25], [0, 0, 0], "io", "integrations");
  an(die, [-0.6, 0, 0.6], "model", "any provider");
  an(sub, [1.3, 0, -1.3], "cache", "your data");
  an(cores[14], [0, 0.03, 0], "worker", "cron");
  return (t: number) => {
    cores.forEach((c, i) => c.scale.set(1, 1 + 1.4 * Math.max(0, Math.sin(t * 2.2 + i * 1.7)) ** 8, 1));
    dots.forEach((d, i) => {
      const P = pts[(i * 3 + Math.floor((t * 0.6 + i * 0.37))) % pts.length];
      const u = (t * 0.6 + i * 0.37) % 1;
      const s = Math.min(P.length - 2, Math.floor(u * (P.length - 1)));
      d.position.lerpVectors(P[s], P[s + 1], u * (P.length - 1) - s);
    });
  };
}

function mkShield(k: Kit) {
  const { add, an, g } = k;
  const s = new THREE.Shape();
  s.moveTo(0, 1.25); s.quadraticCurveTo(0.6, 1.0, 1.05, 1.1); s.lineTo(1.0, 0.1); s.quadraticCurveTo(0.85, -0.95, 0, -1.45); s.quadraticCurveTo(-0.85, -0.95, -1.0, 0.1); s.lineTo(-1.05, 1.1); s.quadraticCurveTo(-0.6, 1.0, 0, 1.25);
  const sg = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 14 });
  sg.translate(0, 0, -0.08);
  const sh = add(sg, [0, 0, 0], 0.7, 0.25);
  const hx: THREE.Mesh[] = [];
  const r = 0.15;
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
    const x = i * r * 1.75 + (j % 2 ? r * 0.875 : 0), y = j * r * 1.52 + 0.05;
    const ok = Math.abs(x) < 0.82 - Math.max(0, -y - 0.1) * 0.62 && y < 1.0 && y > -1.15;
    if (!ok) continue;
    hx.push(add(cyl(r * 0.9, r * 0.9, 0.05, 6), [x, y, 0.16], 1.1, 0.25, [Math.PI / 2, 0, 0]));
  }
  const kh = add(cyl(0.11, 0.11, 0.1, 20), [0, 0.12, 0.22], 2.2, 0.3, [Math.PI / 2, 0, 0]);
  add(box(0.08, 0.26, 0.1), [0, -0.06, 0.22], 2.2, 0.3);
  const orb = new THREE.Group(); g.add(orb);
  const ring = add(new THREE.TorusGeometry(1.75, 0.018, 6, 90), [0, 0, 0], 1.8, 0, [Math.PI / 2 - 0.3, 0, 0], orb);
  const probe = new THREE.Group(); g.add(probe);
  const pb = add(new THREE.OctahedronGeometry(0.12), [0, 0, 0], 2.2, 0.35, undefined, probe);
  const rd = new THREE.Group(); rd.position.z = 0.32; g.add(rd);
  add(new THREE.TorusGeometry(0.62, 0.008, 4, 60), [0, 0, 0], 2, 0, undefined, rd);
  for (let i = 0; i < 4; i++) add(box(0.02, 0.22, 0.02), [Math.cos((i / 4) * TAU) * 0.62, Math.sin((i / 4) * TAU) * 0.62, 0], 2.4, 0, [0, 0, (i / 4) * TAU + Math.PI / 2], rd);
  const sweep = add(box(0.62, 0.012, 0.012), [0.31, 0, 0], 2.6, 0, undefined, rd);
  an(sh, [1.0, 0.6, 0.08], "firewall", "on");
  an(kh, [0, 0, 0.05], "access", "locked");
  an(hx[Math.floor(hx.length / 2) + 3], [0, 0, 0], "ids", "watching");
  an(pb, [0, 0, 0], "probe", "pentest");
  an(ring, [1.75, 0, 0], "scan", "weekly");
  an(hx[2], [0, 0, 0], "logs", "siem");
  an(sweep, [0.3, 0, 0], "patch", "verified");
  return (t: number) => {
    const q = t * 0.7, rx = Math.PI / 2 - 0.3;
    probe.position.set(Math.cos(q) * 1.75, Math.sin(q) * 1.75 * Math.cos(rx), Math.sin(q) * 1.75 * Math.sin(rx));
    rd.rotation.z = -t * 1.4;
    hx.forEach((h, i) => { h.position.z = 0.16 + 0.07 * Math.max(0, Math.sin(t * 1.6 - i * 0.45)) ** 10; });
  };
}

function mkCube(k: Kit) {
  const { add, an, g } = k;
  const M: { m: THREE.Mesh; h: V3; o: number }[] = [];
  const s = 0.56;
  const r = rnd(9);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) {
    const h = v3((x - 1) * s, (y - 1) * s, (z - 1) * s);
    const q = new THREE.Group(); g.add(q);
    const m = add(rb(0.5, 0.5, 0.5, 0.05), [h.x, h.y, h.z], 0.65 + (y === 2 && x === 1 && z === 1 ? 0.8 : 0), 0.24, undefined, q);
    M.push({ m, h, o: y + r() * 0.8 });
  }
  add(new THREE.TorusGeometry(1.3, 0.008, 4, 80), [0, -0.95, 0], 1.6, 0, [Math.PI / 2, 0, 0]);
  an(M[0].m, [0, -0.25, 0.25], "call", "day 1");
  an(M[11].m, [0.25, 0, 0.25], "proposal", "day 3");
  an(M[22].m, [0.25, 0.25, 0], "build", "weeks 2 to 6");
  an(M[22 + 2].m, [0, 0.25, 0], "launch", "you own it");
  an(M[13].m, [0, 0, 0.25], "core", "scope");
  an(M[6].m, [0, 0, 0.25], "tests", "passing");
  return (t: number) => {
    const p = (t / 9) % 1;
    M.forEach(({ m, h, o }) => {
      const a = cl(p * 5.2 - o * 1.1);
      const out = cl((p - 0.86) * 8);
      const e = (1 - sm(a)) * 1.6 + sm(out) * 1.6;
      m.position.set(h.x * (1 + e), h.y * (1 + e) + e * 0.25, h.z * (1 + e));
      m.rotation.y = e * 0.8;
    });
  };
}

function mkCarts(k: Kit) {
  const { add, an, g } = k;
  const C: THREE.Group[] = [];
  const nm = ["onionchat", "psx", "mitsu", "arcx", "xp", "arc/os", "deck"];
  const lb: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const q = new THREE.Group(); q.position.set(-1.5 + i * 0.5, 0, -Math.abs(i - 3) * 0.12); q.rotation.y = (i - 3) * 0.1; g.add(q); C.push(q);
    add(rb(1.1, 1.4, 0.2, 0.05), [0, 0, 0], 0.65, 0.22, undefined, q);
    lb.push(add(box(0.84, 0.66, 0.03), [0, 0.18, 0.1], 1.2, 0.3, undefined, q));
    for (let r = 0; r < 4; r++) add(box(0.7, 0.025, 0.04), [0, -0.38 - r * 0.06, 0.1], 1.7, 0, undefined, q);
    for (let p = 0; p < 9; p++) add(box(0.05, 0.12, 0.03), [-0.4 + p * 0.1, -0.68, 0.03], 2.2, 0, undefined, q);
  }
  const sl = add(box(3.9, 0.12, 0.6), [0, -0.78, -0.2], 0.5, 0.25);
  an(lb[0], [0, 0.33, 0], nm[0], "tor");
  an(lb[2], [0, 0.33, 0], nm[2], "mcp");
  an(lb[4], [0, 0.33, 0], nm[4], "browser os");
  an(lb[6], [0, 0.33, 0], nm[6], "hyprland");
  an(lb[1], [0, 0.33, 0], nm[1], "webgl");
  an(sl, [1.95, 0, 0.3], "slots", "7 of many");
  an(lb[3], [0, 0.33, 0], nm[3], "150 endpoints");
  return (t: number) => {
    const a = Math.floor(t / 2.4) % 7;
    C.forEach((q, i) => { const on = i === a ? sm(cl(((t / 2.4) % 1) * 4)) * (1 - sm(cl(((t / 2.4) % 1) * 4 - 3))) : 0; q.position.y = on * 0.55; });
  };
}

function mkStars(k: Kit) {
  const { add, an, g } = k;
  const big = new THREE.Group(); g.add(big);
  const bs = add(star(1.05, 0.44, 0.22), [0, 0, 0], 0.8, 0.28, undefined, big);
  add(star(0.62, 0.26, 0.06), [0, 0, 0.2], 1.6, 0.3, undefined, big);
  add(new THREE.TorusGeometry(1.25, 0.01, 4, 80), [0, 0, 0], 1.8, 0, undefined, big);
  const orb = new THREE.Group(); g.add(orb);
  const sm4: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const q = new THREE.Group(); orb.add(q); sm4.push(q);
    add(star(0.3, 0.13, 0.08), [0, 0, 0], 1.3, 0.3, undefined, q);
  }
  add(new THREE.TorusGeometry(1.85, 0.008, 4, 100), [0, 0, 0], 1.4, 0, [Math.PI / 2 - 0.25, 0, 0], orb);
  const sp: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) sp.push(add(new THREE.OctahedronGeometry(0.04), [Math.cos(i * 2.4) * (1.2 + (i % 3) * 0.3), Math.sin(i * 1.7) * 1.2, Math.sin(i * 3.1) * 0.6], 2.6, 0));
  an(bs, [0, 1.05, 0.1], "rating", "out of 5");
  an(sm4[0].children[0], [0, 0.3, 0], "quote", "sample");
  an(sm4[2].children[0], [0, 0.3, 0], "client", "your name here");
  an(bs, [-1.0, 0.33, 0.1], "reply", "within a day");
  an(sp[3], [0, 0, 0], "repeat", "clients");
  an(sm4[1].children[0], [0, 0.3, 0], "launch", "on time");
  return (t: number) => {
    big.rotation.y = Math.sin(t * 0.5) * 0.5;
    sm4.forEach((q, i) => { const a = t * 0.45 + (i / 4) * TAU; const rx = Math.PI / 2 - 0.25; q.position.set(Math.cos(a) * 1.85, Math.sin(a) * 1.85 * Math.cos(rx), Math.sin(a) * 1.85 * Math.sin(rx)); q.rotation.y = t * 1.2 + i; });
    sp.forEach((m, i) => m.scale.setScalar(0.4 + Math.max(0, Math.sin(t * 2 + i * 1.3)) ** 4 * 1.4));
  };
}

function mkDish(k: Kit) {
  const { add, an, g } = k;
  const hd = new THREE.Group(); hd.position.set(0, 0.95, 0); hd.rotation.set(-0.75, 0.4, 0); g.add(hd);
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) { const r = (i / 16) * 1.25; pts.push(new THREE.Vector2(r, (r * r) / 4.2)); }
  const dish = add(new THREE.LatheGeometry(pts, 48), [0, 0, 0], 0.8, 0.12, undefined, hd);
  for (let i = 1; i < 4; i++) { const r = i * 0.31; add(new THREE.TorusGeometry(r, 0.006, 4, 60), [0, (r * r) / 4.2, 0], 1.5, 0, [Math.PI / 2, 0, 0], hd); }
  const f = 1.05;
  const horn = add(cyl(0.06, 0.12, 0.22, 20), [0, f, 0], 1.6, 0.3, undefined, hd);
  for (let i = 0; i < 3; i++) { const q = (i / 3) * TAU; add(tube([[Math.cos(q) * 1.2, 0.34, Math.sin(q) * 1.2], [Math.cos(q) * 0.08, f - 0.08, Math.sin(q) * 0.08]], 0.015, 8), [0, 0, 0], 1.8, 0, undefined, hd); }
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) rings.push(add(new THREE.TorusGeometry(0.2, 0.008, 4, 48), [0, f + 0.3, 0], 2, 0, [Math.PI / 2, 0, 0], hd));
  add(cyl(0.1, 0.1, 0.4, 16), [0, -0.1, 0], 1.3, 0.2, undefined, hd);
  const mast = add(cyl(0.09, 0.11, 1.0, 16), [0, 0.45, 0], 1.0, 0.2);
  add(cyl(0.16, 0.16, 0.18, 20), [0, 0.9, 0], 1.2, 0.2);
  const base = add(rb(0.9, 0.14, 0.9, 0.04), [0, -0.07, 0], 0.8, 0.2);
  add(tube([[0.05, 0.6, 0.1], [0.3, 0.1, 0.3], [0.7, -0.05, 0.6]], 0.02, 16), [0, 0, 0], 1.8, 0);
  an(horn, [0, 0.1, 0], "feed", "Ku band");
  an(dish, [1.1, 0.3, 0], "reflector", "1.2 m");
  an(mast, [0.1, 0, 0], "azimuth", "214°");
  an(base, [0.45, 0, 0.45], "mount", "fixed");
  an(rings[0], [0.2, 0, 0], "uplink", "open");
  const sats: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const q = new THREE.Group(); g.add(q); sats.push(q);
    add(box(0.16, 0.16, 0.22), [0, 0, 0], 1.3, 0.3, undefined, q);
    for (const s of [-1, 1]) add(box(0.36, 0.01, 0.16), [s * 0.28, 0, 0], 1.0, 0.3, undefined, q);
    add(cyl(0.004, 0.004, 0.2, 4), [0, 0.18, 0], 2, 0, undefined, q);
  }
  const orb = add(new THREE.TorusGeometry(2.1, 0.006, 4, 120), [0, 1.2, 0], 1.3, 0, [Math.PI / 2 - 0.35, 0, 0]);
  const arcs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) arcs.push(add(new THREE.TorusGeometry(0.5 + i * 0.3, 0.006, 4, 40, 1.1), [-0.9, 2.1, 0.4], 2, 0, [0.4, -0.3, 0.6]));
  const pk: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) pk.push(add(new THREE.OctahedronGeometry(0.04), [0, 0, 0], 2.6, 0));
  an(sats[0].children[0], [0, 0.1, 0], "relay", "telegram");
  an(orb, [2.1, 0, 0], "orbit", "always on");
  return (t: number) => {
    sats.forEach((q, i) => { const a = t * 0.25 + (i / 3) * TAU, rx = Math.PI / 2 - 0.35; q.position.set(Math.cos(a) * 2.1, 1.2 + Math.sin(a) * 2.1 * Math.cos(rx), Math.sin(a) * 2.1 * Math.sin(rx)); q.rotation.set(t * 0.3 + i, a, 0); });
    arcs.forEach((m, i) => { m.visible = Math.sin(t * 3 - i * 0.9) > 0; });
    pk.forEach((m, i) => { const u = (t * 0.35 + i / 5) % 1; m.position.set(-0.2 - u * 1.4, 1.9 + u * 0.8, 0.3 + u * 0.4); m.scale.setScalar(1 - u * 0.6); });
    rings.forEach((m, i) => { const u = (t * 0.45 + i / 3) % 1; m.position.y = f + 0.2 + u * 1.4; m.scale.setScalar(0.4 + u * 3.2); m.visible = u < 0.92; });
    hd.rotation.y = 0.4 + Math.sin(t * 0.3) * 0.1;
  };
}

const MK: [(k: Kit) => (t: number) => void, string, [string, string], [number, number], boolean][] = [
  [mkBlade, "arcangelo.sys", ["design, code", "and security"], [0.06, 0.18], false],
  [mkWeb, "site.html", ["fast pages", "on any screen"], [0.42, -0.62], false],
  [mkDash, "panel.app", ["your data", "in one place"], [0.42, 0.55], false],
  [mkChip, "agent.mcp", ["models wired", "to your tools"], [0.62, -0.45], true],
  [mkShield, "shield.sec", ["found, fixed", "and watched"], [0.1, -0.2], false],
  [mkCube, "build.yml", ["four steps", "no surprises"], [0.5, 0.65], false],
  [mkCarts, "projects.rom", ["7 shipped", "more coming"], [0.25, -0.4], true],
  [mkStars, "reviews.txt", ["client quotes", "samples for now"], [0.12, 0.3], false],
  [mkDish, "uplink.tx", ["replies within", "one day"], [0.16, -0.6], false],
];

const ptVs = `attribute float aS;uniform float uR;uniform float uT;uniform float uD;uniform float uPx;varying float vA;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){vec3 p=position;float s=aS;
vec3 rd=normalize(vec3(h(s*91.)-.5,h(s*37.)-.5,h(s*53.)-.5));
float k=1.-uR;p+=rd*k*k*uD*(.5+h(s*13.)*1.8);
float dr=step(.962,s);float ph=fract(uT*.06+s*17.);
p.x+=dr*ph*uD*1.1;p.y+=dr*ph*uD*.06*sin(s*40.);
vA=(1.-dr*ph)*(.3+.7*h(s*7.));
gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);gl_PointSize=uPx*(1.+dr*.6);}`;
const ptFs = `uniform float uA;varying float vA;void main(){gl_FragColor=vec4(vec3(.86,.9,1.)*vA*uA,1.);}`;

const triA = (g: THREE.BufferGeometry) => {
  const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count;
  const a = v3(), b = v3(), c = v3();
  let s = 0;
  for (let i = 0; i + 2 < n; i += 3) {
    a.fromBufferAttribute(p, ix ? ix.getX(i) : i);
    b.fromBufferAttribute(p, ix ? ix.getX(i + 1) : i + 1);
    c.fromBufferAttribute(p, ix ? ix.getX(i + 2) : i + 2);
    s += b.sub(a).cross(c.sub(a)).length() / 2;
  }
  return s;
};

function scan(g: THREE.Group, n: number) {
  g.updateMatrixWorld(true);
  const ms: THREE.Mesh[] = [];
  g.traverse((q) => { if ((q as THREE.Mesh).isMesh) ms.push(q as THREE.Mesh); });
  const ar = ms.map((m) => triA(m.geometry));
  const tot = ar.reduce((a, b) => a + b, 0) || 1;
  const pos: number[] = [], sd: number[] = [];
  const p = v3();
  const r = rnd(97);
  ms.forEach((m, i) => {
    const c = Math.round((n * ar[i]) / tot);
    if (c < 1) return;
    const smp = new MeshSurfaceSampler(m).build();
    for (let j = 0; j < c; j++) { smp.sample(p); p.applyMatrix4(m.matrixWorld); pos.push(p.x, p.y, p.z); sd.push(r()); }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aS", new THREE.Float32BufferAttribute(sd, 1));
  return geo;
}

function buildAll(fl: boolean, mob: boolean): Spec[] {
  return MK.map(([fn, file, lore, rot, wb], si) => {
    const k = kit(fl);
    const tick = fn(k);
    const o = new THREE.Group();
    k.g.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(k.g);
    const c = bb.getCenter(v3());
    const sz = bb.getSize(v3());
    const md = Math.max(sz.x, sz.y, sz.z);
    const pg = scan(k.g, mob ? 2600 : 5400);
    const r = rnd(11 + si * 7);
    const ex = [...k.g.children].map((ch) => {
      const cc = new THREE.Box3().setFromObject(ch).getCenter(v3());
      const w = new THREE.Group();
      k.g.add(w);
      w.add(ch);
      const d = cc.sub(c).multiplyScalar(0.9).add(v3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(md * 0.22));
      return { w, d };
    });
    const pm = new THREE.ShaderMaterial({ vertexShader: ptVs, fragmentShader: ptFs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uR: { value: 0 }, uT: { value: 0 }, uD: { value: md * 0.7 }, uPx: { value: 1.5 }, uA: { value: 0.3 } } });
    k.g.add(new THREE.Points(pg, pm));
    k.g.position.copy(c).multiplyScalar(-1);
    o.add(k.g);
    const s = (mob ? 1.95 : 2.6) / Math.max(sz.x, sz.y, sz.z * 0.85);
    o.scale.setScalar(s);
    const bxs = sz.clone().multiplyScalar(1.14);
    const bxl = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(bxs.x, bxs.y, bxs.z)), new THREE.ShaderMaterial({ vertexShader: lVs, fragmentShader: lFs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...k.sh, uO: { value: fl ? 0.34 : 0.3 } } }));
    if (wb) o.add(bxl);
    const R = (sz.length() * s) / 2;
    k.sh.uY0.value = -R * 1.1; k.sh.uY1.value = R * 1.1;
    o.visible = false;
    return { o, sh: k.sh, a: k.a, file, lore, tick, rot, box: bxs.multiplyScalar(0.5), ex, pm, md, sc: s };
  });
}

const cf = { current: 0 };
const vel = { current: 0 };
const ms = { x: 0, y: 0, tx: 0, ty: 0, px: -1, py: -1 };
const POS: [number, number, number][] = [[1.55, 0.2, 1.1], [2.05, 0.42, 0.66], [1.05, 0.5, 0.66], [2.2, 0.36, 0.7], [1.4, 0.45, 0.68], [0.55, 0.55, 0.76], [2.2, 0.62, 0.76], [1.15, 0.6, 0.92], [1.9, 0.62, 1]];
const jr = rnd(1 + Math.floor(Math.random() * 99999));
const JIT = POS.map(() => [(jr() - 0.5) * 0.7, (jr() - 0.5) * 0.3, jr() * TAU]);

function Specimens({ specs, fl, mob }: { specs: Spec[]; fl: boolean; mob: boolean }) {
  const { scene, gl, size } = useThree();
  useEffect(() => {
    specs.forEach((s) => scene.add(s.o));
    return () => {
      specs.forEach((s) => {
        scene.remove(s.o);
        s.o.traverse((q) => { const m = q as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); });
      });
    };
  }, [specs, scene]);
  useFrame(({ clock }) => {
    const t = st.reduce ? 0 : clock.elapsedTime;
    const f = cl(cf.current, 0, IDS.length - 1);
    const px = fl ? 1 : 1.5 * gl.getPixelRatio();
    specs.forEach((s, i) => {
      const d = f - i;
      const r = sm(cl(1 - Math.abs(d) * 2.2));
      s.o.visible = r > 0.001;
      if (!s.o.visible) return;
      s.sh.uR.value = r;
      const [px0, py0, ps] = POS[i];
      const [jx, jy, jp] = JIT[i];
      const mv = st.reduce ? 0 : 1;
      const ax = Math.min(1, size.width / size.height / 1.78);
      const dir = i % 2 ? 1 : -1;
      const wx = Math.sin(t * 0.11 + jp) * 0.28 * mv, wy = Math.sin(t * 0.13 + jp * 1.7) * 0.12 * mv;
      const sv = i >= 1 && i <= 4;
      s.o.scale.setScalar(s.sc * (mob ? (sv ? 0.62 : 1) : ps));
      s.o.position.set(mob ? wx * 0.3 + (sv ? 0.5 : 0) : (px0 + jx + wx) * ax - d * 1.8 * dir * mv, (mob ? (sv ? -1.05 : 0) : py0 + jy + wy) + d * 0.7 * mv + Math.sin(t * 0.5 + i) * 0.04, mob ? 0 : Math.sin(t * 0.09 + jp) * 0.4);
      s.o.rotation.set(
        s.rot[0] + Math.sin(t * 0.13 + i * 2) * 0.08 + ms.y * 0.12,
        s.rot[1] + Math.sin(t * 0.19 + i) * (i ? 0.5 : 0.22) + d * 2.2 * dir * mv + ms.x * (i ? 0.35 : 0.2),
        Math.sin(t * 0.11 + i) * 0.04,
      );
      const pulse = Math.pow(Math.max(0, Math.sin(t * 0.42 + i * 1.3)), 6) * 0.2;
      const e = Math.pow(1 - r, 1.5) * 1.1 * mv + pulse * mv;
      s.ex.forEach(({ w, d: dv }) => w.position.copy(dv).multiplyScalar(e));
      const u = s.pm.uniforms;
      u.uR.value = r; u.uT.value = t; u.uPx.value = px;
      u.uA.value = fl ? (1 - r) * 0.9 + 0.04 : 0.26 + (1 - r) * 1.1;
      s.tick(t);
    });
  });
  return null;
}

function Rig({ mob }: { mob: boolean }) {
  const { camera, size } = useThree();
  const pf = useRef(0);
  useEffect(() => {
    const mv = (e: PointerEvent) => { ms.tx = e.clientX / innerWidth - 0.5; ms.ty = e.clientY / innerHeight - 0.5; ms.px = e.clientX; ms.py = e.clientY; };
    const out = () => { ms.px = ms.py = -1; };
    addEventListener("pointermove", mv);
    document.addEventListener("pointerleave", out);
    return () => { removeEventListener("pointermove", mv); document.removeEventListener("pointerleave", out); };
  }, []);
  useFrame((_, dt) => {
    const bs = st.bs;
    const fb = cl(st.f, 0, bs.length - 1);
    const i = Math.floor(fb);
    const a = IDX[bs[i]] ?? 0;
    const b = IDX[bs[Math.min(bs.length - 1, i + 1)]] ?? a;
    const tg = a + (b - a) * sm(fb - i);
    const k = st.reduce ? 1 : 1 - Math.exp(-dt * 3.2);
    cf.current += (tg - cf.current) * k;
    vel.current += (Math.abs(cf.current - pf.current) / Math.max(dt, 0.001) - vel.current) * Math.min(1, dt * 8);
    pf.current = cf.current;
    ms.x += (ms.tx - ms.x) * Math.min(1, dt * 2);
    ms.y += (ms.ty - ms.y) * Math.min(1, dt * 2);
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(0, 0.9, mob ? 10.4 : 8.8);
    c.lookAt(0, 0, 0);
    const W = size.width, H = size.height;
    if (mob) c.setViewOffset(W, H, 0, H * 0.17, W, H);
    else c.clearViewOffset();
  });
  return null;
}

const pVs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const pFs = `uniform sampler2D tD;uniform vec2 uRes;uniform float uFl;uniform float uS;uniform float uT;uniform float uN;uniform float uG;varying vec2 vUv;
float h(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float bay(vec2 p){int x=int(mod(p.x,4.)),y=int(mod(p.y,4.));int i=x+y*4;float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (m[i]+.5)/16.;}
void main(){vec2 uv=vUv;float band=floor(uv.y*30.+floor(uT*16.)*7.);float gg=step(.84,h(band))*uS;uv.x+=(h(band+3.)-.5)*.05*gg;
float tk=floor(uT*12.);vec2 cell=floor(vUv*vec2(16.,10.));float hc=h2(cell+tk*1.7);
float on=step(1.-uG*.2,hc);uv+=on*(vec2(h2(cell+3.1+tk),h2(cell+7.3+tk))-.5)*vec2(.1,.04);
float row=floor(vUv.y*uRes.y/(3.+uFl*2.));float hs=h(row*.37+tk*3.1);float sr=step(1.-uG*.06,hs);
uv.x=mix(uv.x,floor(uv.x*5.)/5.+.1,sr);
float o=uS*.01;vec3 c=vec3(texture2D(tD,uv+vec2(o,0.)).r,texture2D(tD,uv).g,texture2D(tD,uv-vec2(o,0.)).b);
if(uFl>.5){float l=dot(c,vec3(.333));l=smoothstep(.2,.5,l);c=mix(vec3(0.),vec3(1.,.549,.18),step(bay(floor(vUv*uRes)),l));gl_FragColor=vec4(c,1.);return;}
vec3 b=vec3(0.);for(int i=0;i<16;i++){float fi=float(i);if(fi>=uN)break;float a=fi*2.39996;float rr=16.*sqrt((fi+.5)/uN);b+=texture2D(tD,uv+vec2(cos(a),sin(a))*rr/uRes).rgb;}b/=uN;
c=c+b*.6;c=c/(1.+c*.35);
float bl=step(.988,hc)*step(.45,uG)*step(.05,dot(c,vec3(.33)));c=mix(c,vec3(.1,.16,1.)*(.35+dot(c,vec3(.6))),bl*.85);
vec2 d=vUv-.5;c*=1.-.42*pow(clamp(length(d)*1.4,0.,1.),2.);c+=(h2(vUv*uRes+fract(uT*7.)*91.)-.5)*.06;c+=vec3(.036,.036,.038);
gl_FragColor=vec4(c,1.);}`;

const gz = { on: 0, end: 0, nx: 3 };

function Post({ fl, mob }: { fl: boolean; mob: boolean }) {
  const { gl, size, scene, camera } = useThree();
  const rt = useMemo(() => new THREE.WebGLRenderTarget(4, 4, { samples: fl ? 0 : 4, type: THREE.HalfFloatType }), [fl]);
  const q = useMemo(() => {
    const m = new THREE.ShaderMaterial({ vertexShader: pVs, fragmentShader: pFs, depthTest: false, depthWrite: false, uniforms: { tD: { value: rt.texture }, uRes: { value: new THREE.Vector2() }, uFl: { value: fl ? 1 : 0 }, uS: { value: 0 }, uT: { value: 0 }, uN: { value: mob ? 8 : 16 }, uG: { value: 0 } } });
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
    return { s, m, c: new THREE.Camera() };
  }, [rt, fl, mob]);
  useEffect(() => () => rt.dispose(), [rt]);
  useFrame(({ clock }) => {
    const dpr = gl.getPixelRatio();
    const w = fl ? Math.max(1, Math.floor(size.width / 3)) : Math.floor(size.width * dpr);
    const h = fl ? Math.max(1, Math.floor(size.height / 3)) : Math.floor(size.height * dpr);
    if (rt.width !== w || rt.height !== h) {
      rt.setSize(w, h);
      rt.texture.minFilter = rt.texture.magFilter = fl ? THREE.NearestFilter : THREE.LinearFilter;
    }
    const t = clock.elapsedTime;
    if (t > gz.nx) { gz.end = t + 0.12 + Math.random() * 0.22; gz.nx = t + 2.6 + Math.random() * 4.5; gz.on = 0.6 + Math.random() * 0.4; }
    const f = cl(cf.current, 0, IDS.length - 1);
    const tr = 1 - sm(cl(1 - Math.abs(f - Math.round(f)) * 2.6));
    const g = st.reduce ? 0 : Math.max(t < gz.end ? gz.on : 0, tr * 0.9) * (fl ? 0.5 : 1);
    const u = q.m.uniforms;
    u.uRes.value.set(w, h);
    u.uS.value = mob || st.reduce || fl ? 0 : cl((vel.current - 0.5) * 0.8);
    u.uT.value = t;
    u.uG.value = g;
    gl.setRenderTarget(rt);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(q.s, q.c);
  }, 1);
  return null;
}

const fam = (v: string, fb: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || fb;
const GL = "#%&*+=-:0123456789<>/";
const scr = (s: string, p: number, seed: number) => {
  if (p >= 1) return s;
  const n = Math.floor(s.length * p);
  let o = s.slice(0, n);
  for (let i = n; i < s.length; i++) o += s[i] === " " ? " " : GL[Math.floor(Math.abs(Math.sin(seed * 13.1 + i * 7.7)) * GL.length)];
  return o;
};
const hs = (a: number, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const dig = (a: number, b: number, n = 6) => String(Math.floor(hs(a, b) * Math.pow(10, n))).padStart(n, "0");

type Lay = { t0: number; idx: number; w: number; h: number; L: { x: number; y: number }[]; num: { a: number; v: string }[]; hub: { a: number; v: string; to: number[] }[]; net: [number, number][]; fl2: number[] };
type Nd = { x: number; y: number; vx: number; vy: number; k: number; s: number; ph: number };
type Pk = { a: number; b: number; p: number; v: number };

function Ann({ th, mob, cv, specs, fr }: { th: Th; mob: boolean; cv: React.RefObject<HTMLCanvasElement | null>; specs: Spec[]; fr: number }) {
  const { size, gl } = useThree();
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const fonts = useMemo(() => { void fr; void th; return { s: fam("--fs", "monospace"), m: fam("--fm", "monospace") }; }, [th, fr]);
  const lay = useRef<Lay | null>(null);
  const bg = useRef<{ w: number; h: number; n: Nd[]; pk: Pk[] } | null>(null);
  const lt = useRef(0);
  const fl = th === "dark";
  useEffect(() => { lay.current = null; bg.current = null; }, [specs]);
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
    const t = clock.elapsedTime;
    const dt = Math.min(0.1, Math.max(0, t - lt.current));
    lt.current = t;
    const mv = st.reduce ? 0 : 1;
    const ink = fl ? "#ff8c2e" : "#f0f1f2";
    const dim = fl ? "#b0581a" : "#8a8c8e";
    const blue = fl ? "#ff8c2e" : "#2a3bff";
    const fs = fonts.s, fm = fonts.m;
    const txz = mob ? 0 : W * 0.44;
    const za = (px: number) => (px < txz ? 0.4 : 1);
    const f = cl(cf.current, 0, IDS.length - 1);
    const ai = Math.round(f);
    const S = specs[ai];
    const w = sm(cl(1 - Math.abs(f - ai) * 2.6));
    const A: [number, number][] = [];
    if (S && w > 0.02 && S.o.visible) {
      S.o.updateMatrixWorld(true);
      for (const a of S.a) { tmp.copy(a.p); a.o.localToWorld(tmp); tmp.project(camera); A.push([(tmp.x * 0.5 + 0.5) * W, (-tmp.y * 0.5 + 0.5) * H]); }
    }

    if (!bg.current || bg.current.w !== W || bg.current.h !== H) {
      const r = rnd(5);
      const n = fl ? (mob ? 9 : 18) : mob ? 16 : 40;
      const nd: Nd[] = Array.from({ length: n }, (_, i) => ({ x: r() * W, y: r() * H, vx: (r() - 0.5) * 14, vy: (r() - 0.5) * 8, k: i % 9 === 0 ? 2 : r() < 0.3 ? 1 : r() < 0.55 ? 3 : 0, s: 5 + r() * 10, ph: r() * 6 }));
      bg.current = { w: W, h: H, n: nd, pk: Array.from({ length: fl ? 3 : 7 }, () => ({ a: Math.floor(r() * n), b: 0, p: 1, v: 0.6 + r() })) };
    }
    const B = bg.current;
    const oy = -f * H * 0.22;
    const P = B.n.map((n) => {
      n.x += n.vx * dt * mv; n.y += n.vy * dt * mv;
      if (n.x < -20) n.x += W + 40; if (n.x > W + 20) n.x -= W + 40;
      if (n.y < -20) n.y += H + 40; if (n.y > H + 20) n.y -= H + 40;
      const yy = ((((n.y + oy) % (H + 40)) + H + 40) % (H + 40)) - 20;
      return [n.x + Math.sin(t * 0.4 + n.ph) * 6 * mv, yy] as [number, number];
    });
    const lim = mob ? 150 : 240;
    const near = P.map((p, i) => P.map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1])] as [number, number]).filter(([j, dd]) => j !== i && dd < lim).sort((a, b) => a[1] - b[1]).slice(0, 2));
    x.lineWidth = 1;
    x.strokeStyle = ink; x.fillStyle = ink;
    near.forEach((nn, i) => nn.forEach(([j, dd]) => {
      if (j < i && near[j].some(([q]) => q === i)) return;
      x.globalAlpha = (fl ? 0.3 : 0.24) * (1 - dd / lim * 0.6) * Math.min(za(P[i][0]), za(P[j][0]));
      x.beginPath(); x.moveTo(P[i][0], P[i][1]); x.lineTo(P[j][0], P[j][1]); x.stroke();
    }));
    B.pk.forEach((k) => {
      if (k.p >= 1) { k.a = Math.floor(Math.random() * P.length); const nn = near[k.a]; if (!nn.length) return; k.b = nn[Math.floor(Math.random() * nn.length)][0]; k.p = 0; }
      k.p = Math.min(1, k.p + dt * k.v * mv);
      const a = P[k.a], b = P[k.b];
      if (!a || !b) return;
      x.globalAlpha = 0.85 * za(a[0]);
      x.fillRect(a[0] + (b[0] - a[0]) * k.p - 1.5, a[1] + (b[1] - a[1]) * k.p - 1.5, 3, 3);
    });
    if (A.length && !fl) {
      const used = new Set<number>();
      A.forEach((q, ii) => {
        if (ii > 3) return;
        let bi = -1, bd = 1e9;
        P.forEach((p, j) => { if (used.has(j)) return; const dd = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dd < bd) { bd = dd; bi = j; } });
        if (bi < 0) return;
        used.add(bi);
        x.globalAlpha = 0.22 * w * za(P[bi][0]);
        x.beginPath(); x.moveTo(P[bi][0], P[bi][1]); x.lineTo(q[0], q[1]); x.stroke();
      });
    }
    if (!mob && ms.px >= 0) {
      const cp: [number, number] = [ms.px, ms.py];
      P.map((p, j) => [j, Math.hypot(p[0] - cp[0], p[1] - cp[1])] as [number, number]).sort((a, b) => a[1] - b[1]).slice(0, 3).forEach(([j, dd]) => {
        if (dd > 320) return;
        x.globalAlpha = 0.35 * (1 - dd / 320);
        x.beginPath(); x.moveTo(cp[0], cp[1]); x.lineTo(P[j][0], P[j][1]); x.stroke();
      });
      x.globalAlpha = 0.7;
      x.strokeRect(cp[0] - 4.5, cp[1] - 4.5, 9, 9);
      x.font = fl ? `400 11px ${fs}` : `500 10px ${fm}`;
      x.fillText(`[${Math.round(cp[0])},${Math.round(H - cp[1])}]`, cp[0] + 9, cp[1] - 8);
    }
    const src = gl.domElement;
    const gdp = gl.getPixelRatio();
    B.n.forEach((n, i) => {
      const [px, py] = P[i];
      const a = za(px) * (0.6 + 0.4 * Math.sin(t * 1.3 + n.ph));
      x.globalAlpha = a;
      if (n.k === 0) { x.beginPath(); x.arc(px, py, 2, 0, TAU); x.stroke(); }
      else if (n.k === 1) { const s = Math.round(n.s); x.strokeRect(Math.round(px - s / 2) + 0.5, Math.round(py - s / 2) + 0.5, s, s); }
      else if (n.k === 2) {
        const s = Math.round(n.s + 8);
        if (A.length && !fl) {
          const q = A[i % A.length];
          const sw = 46 * gdp;
          try { x.globalAlpha = a * w; x.drawImage(src, q[0] * gdp - sw / 2, q[1] * gdp - sw / 2, sw, sw, px - s / 2, py - s / 2, s, s); } catch {}
        }
        x.globalAlpha = a;
        x.strokeRect(Math.round(px - s / 2) + 0.5, Math.round(py - s / 2) + 0.5, s, s);
      } else {
        x.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3);
        x.globalAlpha = a * 0.75;
        x.font = fl ? `400 11px ${fs}` : `500 10px ${fm}`;
        x.fillText(`[${Math.round(px * 0.5 + 120)},${Math.round((H - py) * 1.3 + 400)}]`, px + 6, py - 5);
      }
    });

    if (!S || w < 0.02 || !A.length) { x.globalAlpha = 1; return; }
    const bx = S.box;
    const C: [number, number][] = [];
    let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      tmp.set(sx * bx.x, sy * bx.y, sz * bx.z); S.o.localToWorld(tmp); tmp.project(camera);
      const p: [number, number] = [(tmp.x * 0.5 + 0.5) * W, (-tmp.y * 0.5 + 0.5) * H];
      C.push(p);
      X0 = Math.min(X0, p[0]); X1 = Math.max(X1, p[0]); Y0 = Math.min(Y0, p[1]); Y1 = Math.max(Y1, p[1]);
    }
    const ocx = (X0 + X1) / 2, ocy = (Y0 + Y1) / 2;
    const maxT = fl ? (mob ? 3 : 4) : mob ? 4 : 5;
    if (!lay.current || lay.current.idx !== ai || lay.current.w !== W || lay.current.h !== H) {
      const r = rnd(31 + ai * 17);
      const L = A.slice(0, maxT).map(([sx, sy]) => {
        let dx = sx - ocx, dy = sy - ocy;
        const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
        const R = (mob ? 60 : 120) + r() * (mob ? 30 : 70);
        return { x: sx + dx * R * 1.2 - ocx, y: sy + dy * R * 0.8 - ocy };
      });
      const minX = (mob ? 6 : W * 0.36) - ocx, maxX = W - 150 - ocx, minY = (mob ? (ai >= 1 && ai <= 4 ? H * 0.42 : 175) : 90) - ocy, maxY = (mob ? (ai >= 1 && ai <= 4 ? H * 0.7 : H * 0.56) : ai >= 1 && ai <= 4 ? H * 0.6 : H - 110) - ocy;
      for (let it = 0; it < 60; it++) for (let i = 0; i < L.length; i++) {
        const a = L[i];
        a.x = Math.min(maxX, Math.max(minX, a.x)); a.y = Math.min(maxY, Math.max(minY, a.y));
        for (let j = 0; j < L.length; j++) { if (i === j) continue; const b = L[j]; if (Math.abs(a.x - b.x) < 120 && Math.abs(a.y - b.y) < 40) a.y += a.y < b.y ? -3 : 3; }
      }
      const num = Array.from({ length: fl || mob ? 0 : 3 }, () => ({ a: Math.floor(r() * A.length), v: ((r() - 0.5) * 320).toFixed(r() > 0.5 ? 4 : 3) }));
      const hub = fl || mob ? [] : [{ a: Math.floor(r() * A.length), v: `${Math.floor(r() * 2400)}.${Math.floor(100 + r() * 899)}.${Math.floor(100 + r() * 899)}`, to: Array.from({ length: 3 }, () => Math.floor(r() * A.length)) }];
      const net: [number, number][] = [];
      for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) if (r() > (fl ? 0.8 : 0.55)) net.push([i, j]);
      const fl2 = [Math.floor(r() * A.length), Math.floor(r() * A.length)];
      lay.current = { t0: t, idx: ai, w: W, h: H, L, num, hub, net, fl2 };
    }
    const Ly = lay.current;
    const dt0 = t - Ly.t0;
    const pd = (k: number) => cl(dt0 * 1.8 - k * 0.12);
    const id = (i: number) => String(572000 + ai * 1371 + i * 13 + Math.floor(hs(i, ai) * 9));
    x.lineWidth = 1;
    x.strokeStyle = ink; x.fillStyle = ink;

    Ly.net.forEach(([i, j], k) => {
      x.globalAlpha = (fl ? 0.5 : 0.42) * w;
      x.beginPath(); x.moveTo(A[i][0], A[i][1]);
      if (k % 4 === 0) { const mx = (A[i][0] + A[j][0]) / 2 + 40, my = (A[i][1] + A[j][1]) / 2 - 30; x.quadraticCurveTo(mx, my, A[j][0], A[j][1]); }
      else x.lineTo(A[j][0], A[j][1]);
      x.stroke();
    });
    const bot = [...C].sort((a, b) => b[1] - a[1]).slice(0, 2);
    Ly.fl2.forEach((ix, k) => {
      const q = A[ix], b = bot[k];
      if (!q || !b) return;
      x.globalAlpha = 0.5 * w;
      x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(b[0], b[1]); x.stroke();
      x.globalAlpha = w;
      x.fillStyle = blue; x.beginPath(); x.ellipse(b[0], b[1], 5, 3.5, 0, 0, TAU); x.fill();
      x.fillStyle = ink;
      x.font = fl ? `400 11px ${fs}` : `500 12px ${fm}`;
      x.fillText(scr(id(40 + k), pd(k + 3), k), b[0] + 8, b[1] + 4);
    });

    if (!fl) {
      Ly.hub.forEach((hb, k) => {
        const [hx, hy] = A[hb.a];
        x.globalAlpha = 0.4 * w;
        hb.to.forEach((q) => { x.beginPath(); x.moveTo(hx, hy); x.lineTo(A[q][0], A[q][1]); x.stroke(); });
        x.globalAlpha = w;
        x.font = `700 13px ${fm}`;
        x.fillText(scr(hb.v, pd(k + 2), k + ai), hx + 10, hy - 8);
      });
      Ly.num.forEach((n, k) => {
        const [sx, sy] = A[n.a];
        const ang = (k / Ly.num.length) * TAU + ai;
        const lx = Math.min(W - 70, Math.max(mob ? 10 : W * 0.46, sx + Math.cos(ang) * 70)), ly = sy + Math.sin(ang) * 46;
        x.globalAlpha = 0.55 * w;
        x.beginPath(); x.moveTo(sx, sy); x.lineTo(lx, ly); x.stroke();
        x.globalAlpha = w;
        x.font = `500 10px ${fm}`;
        const tw = x.measureText(n.v).width + 10;
        if (k === 2) { x.fillStyle = "rgba(140,140,140,.28)"; x.fillRect(lx - tw / 2, ly - 9, tw + 12, 17); x.strokeRect(lx - tw / 2 + 0.5, ly - 8.5, tw + 12, 17); x.fillStyle = ink; }
        else { x.strokeRect(Math.round(lx - tw / 2) + 0.5, Math.round(ly - 9) + 0.5, tw, 16); x.fillText(scr(n.v, pd(k + 1), k), lx - tw / 2 + 5, ly + 3); }
      });
    }

    const foc = Math.floor(t / 2.2) % A.length;
    A.forEach(([sx, sy], i) => {
      const big = i === foc || i === (foc + 3) % A.length;
      const rr = big ? 6 + 3 * Math.sin(t * 2.4 + i) : 3;
      x.globalAlpha = w;
      x.fillStyle = blue;
      if (fl) x.fillRect(Math.round(sx - rr / 2), Math.round(sy - rr / 2), Math.round(rr), Math.round(rr));
      else { x.beginPath(); x.ellipse(sx, sy, rr * 0.62, rr, 0.2, 0, TAU); x.fill(); }
      x.fillStyle = ink;
      if ((i >= maxT && !mob) || big) {
        x.font = fl ? `400 11px ${fs}` : `500 12px ${fm}`;
        x.fillText(scr(id(i), pd(i), i), sx + 8, sy + 4);
      }
    });

    S.a.slice(0, maxT).forEach((a, i) => {
      const [sx, sy] = A[i];
      const l = Ly.L[i];
      const lx = ocx + l.x, ly = ocy + l.y;
      x.globalAlpha = (fl ? 1 : 0.75) * w;
      x.lineWidth = fl ? 2 : 1;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(lx, ly); x.stroke();
      x.globalAlpha = w;
      x.font = fl ? `400 12px ${fs}` : `500 11px ${fm}`;
      const t1 = scr(a.t, pd(i), i), t2 = scr(a.v, pd(i + 1), i + 9);
      const bw = Math.max(x.measureText(t1).width, x.measureText(t2).width) + 16;
      const bh = fl ? 36 : 32;
      const bxx = Math.round(lx < sx ? lx - bw : lx), byy = Math.round(ly - bh / 2);
      x.fillStyle = fl ? "#000" : "rgba(10,10,10,.62)";
      x.fillRect(bxx, byy, bw, bh);
      x.strokeRect(bxx + 0.5, byy + 0.5, bw, bh);
      x.lineWidth = 1;
      x.fillStyle = ink; x.fillText(t1, bxx + 8, byy + (fl ? 15 : 14));
      x.fillStyle = dim; x.fillText(t2, bxx + 8, byy + (fl ? 29 : 27));
      x.fillStyle = ink;
    });

    if (!mob) {
      x.globalAlpha = 0.75 * w;
      x.font = fl ? `400 11px ${fs}` : `500 10px ${fm}`;
      const hx = Math.max(txz + 10, X0 - 40), hy = Math.max(96, Y0 - 40);
      if (!fl) for (let k = 0; k < 6; k++) x.fillText(dig(k + ai * 7, Math.floor(t * 2.5 + k * 0.37)).slice(0, 6 + (k % 2)), hx, hy + k * 15);
      const rx = Math.min(W - 70, X1 + 10);
      for (let k = 0; k < 4; k++) {
        const ty = Y1 - 150 + k * (k === 3 ? 46 : 42);
        x.beginPath(); x.moveTo(rx, ty - 7); x.lineTo(rx + 5, ty - 4); x.lineTo(rx, ty - 1); x.fill();
        x.fillText(dig(ai + 20, k + (k === 3 ? 2 : 0)), rx + 10, ty);
      }
      if (ai === 0) {
      const wy = Math.min(H - 70, Y1 + 14), wx0 = Math.max(txz + 10, X0), wx1 = Math.min(W - 80, X1), wh = 34;
      x.globalAlpha = 0.55 * w;
      x.strokeRect(Math.round(wx0) + 0.5, Math.round(wy) + 0.5, Math.round(wx1 - wx0), wh);
      x.fillRect(wx0 + 8, wy + 11, 14, 12);
      x.globalAlpha = 0.85 * w;
      x.beginPath();
      for (let px = wx0 + 34; px < wx1 - 8; px += 2) {
        const u = px * 0.09 + t * 7;
        const env = 0.35 + 0.65 * Math.abs(Math.sin(px * 0.013 + t * 0.9));
        const yy = wy + wh / 2 + Math.sin(u) * Math.sin(u * 0.37 + t) * (wh * 0.34) * env;
        if (px === wx0 + 34) x.moveTo(px, yy); else x.lineTo(px, yy);
      }
      x.stroke();
      x.globalAlpha = 0.7 * w;
      for (let k = 0; k < 4; k++) {
        const px = wx0 + ((wx1 - wx0) * (k + 0.5)) / 4;
        x.beginPath(); x.moveTo(px, wy + wh); x.lineTo(px, wy + wh + 5); x.stroke();
        x.fillText(id(60 + k), px - 18, wy + wh + 17);
      }
      }
    }

    x.globalAlpha = w;
    if (!mob) {
      const tx = Math.min(W - 200, X1 + 18), ty = Math.max(120, Y0 + 50);
      x.beginPath(); x.moveTo(tx, ty - 24); x.lineTo(tx + 34, ty - 24); x.stroke();
      x.font = fl ? `400 15px ${fs}` : `500 16px ${fm}`;
      x.fillText(scr(`object (${ai + 1})`, pd(0), ai), tx, ty);
      x.fillStyle = dim; x.font = fl ? `400 12px ${fs}` : `500 13px ${fm}`;
      [S.file, S.lore[0], S.lore[1]].forEach((s, k) => x.fillText(scr(s, pd(k + 1), k + ai), tx, ty + 26 + k * 19));
      x.fillStyle = ink;
    }
    if (!fl && !mob) {
      x.font = `500 11px ${fm}`;
      const r = rnd(7 + ai);
      const tick = Math.floor(t * 5);
      x.globalAlpha = 0.45 * w;
      const ax = Math.max(txz + 70, X0 - 10);
      for (let gy = Y0 + 10; gy < Y1 - 10; gy += 13) for (let gx = ax - 64; gx < ax + 6; gx += 8) {
        const v = r();
        const k = Math.floor(Math.max(0, v * 1.6 - (Math.abs(gy - ocy) / (Y1 - Y0)) * 1.8 - (ax + 6 - gx) / 80) * 8);
        if (k <= 0) continue;
        const fk = (gx * 7 + gy * 13 + tick) % 23 === 0 ? 1 : 0;
        x.fillText(" .:-=+*#%"[Math.min(8, k + fk)], gx, gy);
      }
    }
    x.globalAlpha = 1;
  }, 2);
  return null;
}

function Junk({ fl, mob }: { fl: boolean; mob: boolean }) {
  const { scene } = useThree();
  const J = useMemo(() => {
    const r = rnd(77);
    const gs = [new THREE.BoxGeometry(1, 1, 1), new THREE.OctahedronGeometry(0.7), new THREE.IcosahedronGeometry(0.7), new THREE.TetrahedronGeometry(0.8), new THREE.TorusGeometry(0.6, 0.02, 4, 24), new THREE.CylinderGeometry(0.4, 0.4, 1, 6)];
    const eg = gs.map((q) => new THREE.EdgesGeometry(q));
    const mt = new THREE.ShaderMaterial({ vertexShader: lVs, fragmentShader: lFs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uO: { value: fl ? 0.3 : 0.15 }, uR: { value: 1 }, uY0: { value: -200 }, uY1: { value: 200 } } });
    const n = fl ? (mob ? 4 : 7) : mob ? 10 : 22;
    const g = new THREE.Group();
    const it = Array.from({ length: n }, (_, i) => {
      const m = new THREE.LineSegments(eg[i % eg.length], mt);
      const z = -3 - r() * 9;
      const sp = (8.8 - z) * 0.5;
      const b = v3((r() - 0.5) * sp * 2.4, (r() - 0.5) * sp * 1.4, z);
      m.scale.setScalar(0.25 + r() * 0.7);
      g.add(m);
      return { m, b, v: v3(r() - 0.5, r() - 0.5, r() - 0.5), p: r() * TAU, h: sp * 1.4 };
    });
    return { g, it, gs, eg, mt };
  }, [fl, mob]);
  useEffect(() => {
    scene.add(J.g);
    return () => { scene.remove(J.g); J.gs.forEach((q) => q.dispose()); J.eg.forEach((q) => q.dispose()); J.mt.dispose(); };
  }, [J, scene]);
  useFrame(({ clock }) => {
    const t = st.reduce ? 0 : clock.elapsedTime;
    const f = cf.current;
    J.it.forEach(({ m, b, v, p, h }) => {
      const y = b.y + f * 0.5 + t * 0.03;
      m.position.set(b.x + Math.sin(t * 0.1 + p) * 0.4, ((((y + h / 2) % h) + h) % h) - h / 2, b.z);
      m.rotation.set(t * v.x * 0.4 + p, t * v.y * 0.4, t * v.z * 0.3);
    });
  });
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
  const fl = th === "dark";
  const specs = useMemo(() => buildAll(fl, mob), [fl, mob]);
  useEffect(() => {
    scene.background = new THREE.Color(fl ? "#000000" : "#0a0a0a");
    invalidate();
  }, [fl, scene, invalidate]);
  return (
    <>
      <Junk fl={fl} mob={mob} />
      <Specimens specs={specs} fl={fl} mob={mob} />
      <Rig mob={mob} />
      <Post fl={fl} mob={mob} />
      <Ann th={th} mob={mob} cv={cv} specs={specs} fr={fr} />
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
        dpr={[1, mob ? 1.25 : 1.6]}
        camera={{ fov: 28, near: 0.1, far: 60, position: [0, 0.9, 8.8] }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
        onCreated={() => { document.documentElement.dataset.gl = "ready"; }}
      >
        <Scene th={th} mob={mob} cv={cv} fr={fr} />
      </Canvas>
      <canvas ref={cv} className="gl-o" />
    </div>
  );
}
