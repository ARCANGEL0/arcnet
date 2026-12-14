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
type Spec = { o: THREE.Group; sh: Sh; a: An[]; file: string; lore: [string, string]; tick: (t: number) => void; rot: [number, number]; box: V3; ex: { w: THREE.Group; d: V3 }[]; pm: THREE.ShaderMaterial; md: number };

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
const taper = (geo: THREE.BufferGeometry, k: number, dish = 0) => {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const p = geo.attributes.position;
  const h = bb.max.y - bb.min.y;
  const rx = bb.max.x;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const u = (y - bb.min.y) / h;
    const s = 1 + (k - 1) * u;
    const x = p.getX(i) * s, z = p.getZ(i) * s;
    p.setXYZ(i, x, y - (u > 0.97 ? dish * (1 - Math.min(1, (x * x + z * z) / (rx * rx * k * k))) : 0), z);
  }
  geo.computeVertexNormals();
  return geo;
};
const helix = (r: number, h: number, n: number, tr: number) => {
  const pts: V3[] = [];
  for (let i = 0; i <= n * 32; i++) { const q = (i / 32) * TAU; pts.push(v3(Math.cos(q) * r, (h * i) / (n * 32), Math.sin(q) * r)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 32, tr, 5);
};
const spiral = (r0: number, r1: number, n: number, tr: number) => {
  const pts: V3[] = [];
  for (let i = 0; i <= n * 40; i++) { const u = i / (n * 40); const q = u * n * TAU; const r = r0 + (r1 - r0) * u; pts.push(v3(Math.cos(q) * r, Math.sin(q) * r, 0)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 40, tr, 4);
};
const tube = (pts: number[][], r: number, seg = 48) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => v3(q[0], q[1], q[2]))), seg, r, 8);
const gear = (n: number, r: number, th: number, hole: number, win: number, dep: number) => {
  const s = new THREE.Shape();
  const ro = r + th * 0.5, ri = r - th * 0.5, sp = TAU / n;
  for (let i = 0; i < n; i++) {
    const q = i * sp;
    const pts: [number, number][] = [[ri, q], [ro, q + sp * 0.18], [ro, q + sp * 0.42], [ri, q + sp * 0.6]];
    pts.forEach(([rr, aa], j) => (i === 0 && j === 0 ? s.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : s.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr)));
  }
  s.closePath();
  const hp = new THREE.Path(); hp.absarc(0, 0, hole, 0, TAU, true); s.holes.push(hp);
  for (let i = 0; i < win; i++) {
    const q = (i / win) * TAU, m = (hole + ri) / 2, wr = (ri - hole) * 0.32;
    const w = new THREE.Path(); w.absarc(Math.cos(q) * m, Math.sin(q) * m, wr, 0, TAU, true); s.holes.push(w);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: dep, bevelEnabled: false, curveSegments: 10 });
  geo.translate(0, 0, -dep / 2);
  return geo;
};

function mkSwitch(k: Kit) {
  const { add, an, g } = k;
  const cap = new THREE.Group(); g.add(cap);
  const cp = add(taper(rb(1.3, 0.66, 1.3, 0.12), 0.74, 0.07), [0, 1.66, 0], 0.85, 0.24, undefined, cap);
  add(box(0.13, 0.55, 0.38), [0, 1.08, 0], 1.3, 0.3, undefined, cap);
  add(box(0.38, 0.55, 0.13), [0, 1.08, 0], 1.3, 0.3, undefined, cap);
  add(box(0.46, 0.3, 0.46), [0, 0.92, 0], 1.0, 0.22, undefined, cap);
  const top = add(taper(rb(1.1, 0.4, 1.1, 0.06), 0.9), [0, 0.74, 0], 0.75);
  add(box(0.3, 0.12, 0.03), [0, 0.74, 0.5], 1.7, 0.3);
  for (const s of [-1, 1]) { add(box(0.06, 0.22, 0.3), [s * 0.56, 0.6, 0], 1.2, 0.25); add(box(0.3, 0.22, 0.06), [0, 0.6, s * 0.56], 1.2, 0.25); }
  add(rb(1.1, 0.36, 1.1, 0.06), [0, 0.36, 0], 0.75);
  const spr = add(helix(0.2, 0.74, 8, 0.016), [0, 0.18, 0], 2.4, 0);
  const lf = add(box(0.03, 0.5, 0.2), [0.36, 0.42, 0.12], 1.9, 0.3);
  add(box(0.03, 0.4, 0.2), [0.29, 0.38, 0.12], 1.9, 0.3, [0, 0, 0.18]);
  add(cyl(0.16, 0.16, 0.34, 20), [0, 0.02, 0], 1.1, 0.2);
  const p1 = add(cyl(0.035, 0.035, 0.5, 10), [0.36, -0.12, 0.12], 2.4, 0.2);
  add(cyl(0.035, 0.035, 0.5, 10), [-0.24, -0.12, 0.3], 2.4, 0.2);
  for (const s of [-1, 1]) add(cyl(0.07, 0.07, 0.28, 12), [s * 0.5, -0.02, 0], 1.1, 0.2);
  add(cyl(0.035, 0.035, 0.16, 10), [-0.2, 0.18, 0.48], 2.2, 0);
  an(cp, [0, 0.3, 0], "keycap", "PBT 1.5 mm");
  an(cap, [0, 1.15, 0.19], "stem", "4.0 mm travel");
  an(spr, [0.2, 0.45, 0], "spring", "62 g");
  an(lf, [0, 0.2, 0.1], "contact", "closed");
  an(p1, [0, -0.25, 0], "pin", "gold plated");
  an(top, [0, 0, 0.55], "led", "3 mm");
  return (t: number) => {
    const c = Math.max(0, Math.sin(t * 1.3)) ** 6;
    cap.position.y = -0.2 * c;
    spr.scale.y = 1 - 0.27 * c;
  };
}

function mkLaptop(k: Kit) {
  const { add, an, g } = k;
  add(rb(3, 0.14, 2, 0.05), [0, 0.07, 0], 0.7, 0.2);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) add(box(0.19, 0.03, 0.17), [-1.2 + c * 0.218, 0.155, -0.72 + r * 0.21], 1.0, 0.12);
  const tp = add(box(0.95, 0.01, 0.55), [0, 0.15, 0.6], 0.9, 0.3);
  const bt = add(box(0.8, 0.06, 0.7), [-0.5, 0.06, 0.45], 1.4, 0.2);
  add(box(0.8, 0.06, 0.7), [0.5, 0.06, 0.45], 1.4, 0.2);
  const fan = new THREE.Group(); fan.position.set(1.05, 0.07, -0.6); g.add(fan);
  add(cyl(0.3, 0.3, 0.06, 32), [0, 0, 0], 0.7, 0.2, undefined, fan);
  for (let i = 0; i < 9; i++) add(box(0.24, 0.04, 0.05), [Math.cos((i / 9) * TAU) * 0.15, 0, Math.sin((i / 9) * TAU) * 0.15], 1.6, 0.2, [0, -(i / 9) * TAU + 0.5, 0], fan);
  add(tube([[1.05, 0.07, -0.6], [0.4, 0.07, -0.55], [0, 0.07, -0.3]], 0.03, 24), [0, 0, 0], 1.8, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.14, -1); lid.rotation.x = -0.32; g.add(lid);
  add(rb(3, 2, 0.08, 0.05), [0, 1, -0.02], 0.7, 0.22, undefined, lid);
  const scr = add(box(2.78, 1.72, 0.01), [0, 1.02, 0.025], 0.4, 0.15, undefined, lid);
  const L = (w: number, h: number, x: number, y: number, kk = 1.5) => add(box(w, h, 0.012), [x, y, 0.04], kk, 0.35, undefined, lid);
  L(2.5, 0.12, 0, 1.72);
  const hb = L(1.3, 0.5, -0.5, 1.28, 1.1);
  L(0.8, 0.07, 0.7, 1.42); L(0.6, 0.07, 0.6, 1.28); L(0.4, 0.12, 0.5, 1.1, 2);
  const cd = L(0.75, 0.45, -0.85, 0.62);
  L(0.75, 0.45, 0, 0.62); L(0.75, 0.45, 0.85, 0.62);
  add(cyl(0.03, 0.03, 0.02, 12), [0, 1.93, 0.04], 2, 0, [Math.PI / 2, 0, 0], lid);
  add(cyl(0.05, 0.05, 2.6, 16), [0, 0.14, -1], 1.2, 0.2, [0, 0, Math.PI / 2]);
  an(scr, [1.2, -0.7, 0], "viewport", "1440 x 900");
  an(hb, [0, 0, 0], "hero", "loads in 0.8 s");
  an(cd, [0, 0, 0], "grid", "3 columns");
  an(bt, [0, 0, 0], "battery", "72 Wh");
  an(fan, [0, 0, 0], "fan", "2400 rpm");
  an(tp, [0, 0, 0], "input", "touch");
  return (t: number) => { fan.rotation.y = -t * 6; };
}

function mkPhone(k: Kit) {
  const { add, an } = k;
  add(rb(1.5, 3.05, 0.17, 0.16), [0, 0, 0], 0.75, 0.22);
  const scr = add(box(1.36, 2.88, 0.01), [0, 0, 0.08], 0.35, 0.12);
  add(rb(0.66, 0.66, 0.05, 0.13), [-0.36, 1.1, -0.11], 0.9, 0.25);
  const lens: THREE.Mesh[] = [];
  for (const [x, y] of [[-0.52, 1.26], [-0.52, 0.94], [-0.2, 1.1]]) {
    lens.push(add(cyl(0.12, 0.12, 0.1, 28), [x, y, -0.14], 1.4, 0.3, [Math.PI / 2, 0, 0]));
    add(new THREE.TorusGeometry(0.135, 0.012, 6, 28), [x, y, -0.19], 2.2, 0);
  }
  add(cyl(0.04, 0.04, 0.04, 12), [-0.2, 1.33, -0.14], 2, 0, [Math.PI / 2, 0, 0]);
  add(box(1.22, 0.92, 0.03), [0, 0.88, -0.02], 1.0, 0.25);
  add(box(0.3, 0.7, 0.03), [0.46, 0.1, -0.02], 1.0, 0.25);
  const soc = add(box(0.34, 0.34, 0.06), [0.2, 0.95, -0.02], 2, 0.35);
  for (const [x, y, w, h] of [[0.2, 0.55, 0.3, 0.18], [0.46, 0.3, 0.2, 0.2], [0.46, -0.05, 0.16, 0.12], [-0.05, 0.6, 0.14, 0.14]]) add(box(w, h, 0.05), [x, y, -0.02], 1.8, 0.3);
  const bat = add(rb(1.1, 1.35, 0.05, 0.03), [-0.1, -0.6, -0.02], 0.85, 0.22);
  const coil = add(spiral(0.12, 0.42, 9, 0.006), [-0.1, -0.55, -0.075], 2.2, 0);
  const tap = add(box(0.5, 0.14, 0.06), [0.3, -1.38, -0.02], 1.5, 0.3);
  for (let i = 0; i < 6; i++) add(cyl(0.022, 0.022, 0.05, 8), [-0.5 + i * 0.07, -1.46, 0], 2, 0, [Math.PI / 2, 0, 0]);
  const port = add(rb(0.3, 0.07, 0.08, 0.03), [0, -1.5, 0], 1.8, 0.3);
  for (const [y, h] of [[0.9, 0.36], [0.4, 0.2], [0.15, 0.2]]) add(box(0.03, h, 0.06), [-0.77, y, 0], 1.4, 0.3);
  add(box(0.03, 0.42, 0.06), [0.77, 0.7, 0], 1.4, 0.3);
  an(lens[0], [0, 0, 0], "camera", "48 MP");
  an(soc, [0, 0, 0], "soc", "6 cores");
  an(bat, [0.3, 0.3, 0], "battery", "4500 mAh");
  an(coil, [0.3, 0, 0], "charging", "15 W coil");
  an(port, [0, 0, 0], "port", "USB-C");
  an(scr, [0.6, -0.4, 0], "screen", "120 Hz");
  an(tap, [0, 0, 0], "haptics", "taptic");
  return () => {};
}

function mkServer(k: Kit) {
  const { add, an, g } = k;
  const ch = add(box(3.2, 0.46, 2.2), [0, 0.23, 0], 0.55, 0.22);
  const fans: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const f = new THREE.Group(); f.position.set(-1.2 + i * 0.6, 0.23, 0.55); g.add(f); fans.push(f);
    add(rb(0.5, 0.42, 0.14, 0.04), [0, 0, 0], 0.7, 0.2, undefined, f);
    const hub = new THREE.Group(); f.add(hub); hub.name = "hub";
    add(cyl(0.06, 0.06, 0.1, 14), [0, 0, 0], 1.6, 0.2, [Math.PI / 2, 0, 0], hub);
    for (let b = 0; b < 7; b++) add(box(0.04, 0.17, 0.02), [Math.cos((b / 7) * TAU) * 0.1, Math.sin((b / 7) * TAU) * 0.1, 0], 1.6, 0.2, [0.4, 0, (b / 7) * TAU], hub);
  }
  const cpu: THREE.Mesh[] = [];
  for (const x of [-0.65, 0.45]) {
    cpu.push(add(box(0.6, 0.06, 0.6), [x, 0.05, -0.1], 2, 0.3));
    for (let f = 0; f < 9; f++) add(box(0.6, 0.28, 0.012), [x, 0.24, -0.38 + f * 0.07], 1.2, 0.15);
  }
  const ram: THREE.Mesh[] = [];
  for (const x of [-1.25, -1.15, -0.1, 0, 0.95, 1.05]) ram.push(add(box(0.03, 0.3, 0.9), [x, 0.2, -0.15], 1.4, 0.2));
  const psu = add(box(0.55, 0.36, 0.7), [1.25, 0.2, -0.65], 0.9, 0.25);
  const ports: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) ports.push(add(box(0.14, 0.11, 0.06), [-1.1 + i * 0.22, 0.25, -1.1], 1.8, 0.3));
  const cab: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) cab.push(add(tube([[-1.1 + i * 0.22, 0.25, -1.13], [-1.1 + i * 0.22, 0.25, -1.5], [-1.3 + i * 0.5, -0.1, -1.9], [-1.6 + i * 0.9, -0.7, -2.1]], 0.025), [0, 0, 0], 1.7, 0));
  an(cpu[0], [0, 0.35, 0.3], "cpu", "64 threads");
  an(fans[2], [0, 0, 0.07], "fan", "7k rpm");
  an(ram[2], [0, 0.15, 0.3], "ram", "256 GB");
  an(ports[1], [0, 0, 0], "eth0", "10 Gb/s");
  an(cab[1], [0, 0, 0], "route", "/v1/orders");
  an(psu, [0, 0.18, 0], "psu", "800 W");
  an(ch, [1.6, 0.2, 1.1], "uptime", "99.98 %");
  return (t: number) => fans.forEach((f, i) => { f.getObjectByName("hub")!.rotation.z = t * (7 + i * 0.3); });
}

function mkLock(k: Kit) {
  const { add, an, g } = k;
  const s = new THREE.Shape();
  const w = 0.85, h = 0.72, r = 0.22;
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const bg = new THREE.ExtrudeGeometry(s, { depth: 0.56, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 8 });
  bg.translate(0, 0, -0.28);
  const body = add(bg, [0, -0.2, 0], 0.8, 0.2);
  const shk = add(tube([[-0.52, 0.45, 0], [-0.52, 1.05, 0], [-0.4, 1.42, 0], [0, 1.6, 0], [0.4, 1.42, 0], [0.52, 1.05, 0], [0.52, 0.62, 0]], 0.11, 60), [0, 0, 0], 1.1, 0);
  add(cyl(0.3, 0.3, 0.66, 32), [0, -0.5, 0], 0.9, 0.22, [Math.PI / 2, 0, 0]);
  const plug = add(cyl(0.22, 0.22, 0.68, 32), [0, -0.5, 0], 1.1, 0.25, [Math.PI / 2, 0, 0]);
  const pins: THREE.Mesh[] = [];
  const bit = [3, 5, 2, 4, 1];
  for (let i = 0; i < 5; i++) {
    const x = -0.4 + i * 0.2, kp = 0.1 + bit[i] * 0.035;
    pins.push(add(cyl(0.035, 0.035, kp, 10), [x, -0.3 + kp / 2, 0], 2.3, 0));
    add(cyl(0.035, 0.035, 0.18, 10), [x, -0.3 + kp + 0.1, 0], 1.5, 0);
    add(helix(0.04, 0.22, 6, 0.006), [x, -0.3 + kp + 0.2, 0], 2, 0);
  }
  const ks = new THREE.Shape();
  ks.moveTo(0, 0);
  ks.lineTo(1.1, 0);
  ks.lineTo(1.1, 0.12);
  [0.95, 0.8, 0.65, 0.5, 0.35].forEach((x, i) => { ks.lineTo(x + 0.06, 0.1 + bit[i] * 0.035); ks.lineTo(x - 0.06, 0.1); });
  ks.lineTo(0, 0.24); ks.closePath();
  const kg = new THREE.ExtrudeGeometry(ks, { depth: 0.04, bevelEnabled: false });
  const key = new THREE.Group(); key.position.set(0, -0.62, 0.55); key.rotation.y = Math.PI / 2; g.add(key);
  const kb = add(kg, [0, 0, -0.02], 1.5, 0.35, undefined, key);
  add(new THREE.TorusGeometry(0.28, 0.07, 10, 36), [-0.36, 0.12, 0], 1.0, 0, undefined, key);
  const kw = add(box(0.05, 0.3, 0.02), [0, -0.55, 0.34], 1.6, 0.3);
  an(shk, [0, 0, 0], "shackle", "hardened");
  an(pins[0], [0, 0, 0], "pin 1", "set");
  an(pins[2], [0, 0, 0], "pin 3", "set");
  an(pins[4], [0, 0, 0], "pin 5", "binding");
  an(kw, [0, 0, 0], "keyway", "open");
  an(kb, [0.3, 0.1, 0], "key", "3 5 2 4 1");
  an(plug, [0, 0.33, 0], "plug", "turns 90°");
  an(body, [0.85, 0, 0.3], "report", "2 high, 1 mid");
  return (t: number) => { key.position.z = 0.55 + Math.max(0, Math.sin(t * 0.7)) * 0.35; };
}

function mkGears(k: Kit) {
  const { add, an, g } = k;
  const G = [
    { n: 20, r: 0.95, x: -0.45, y: 0.2, z: 0, w: 5 },
    { n: 13, r: 0.6, x: 0.98, y: 0.58, z: 0.05, w: 4 },
    { n: 10, r: 0.46, x: 0.62, y: -0.68, z: -0.05, w: 3 },
    { n: 8, r: 0.37, x: -0.2, y: -1.12, z: 0.08, w: 0 },
  ];
  const gs = G.map((q) => {
    const gr = new THREE.Group(); gr.position.set(q.x, q.y, q.z); g.add(gr);
    add(gear(q.n, q.r, 0.14, q.r * 0.18, q.w, 0.16), [0, 0, 0], 0.95, 0.25, undefined, gr);
    add(cyl(q.r * 0.18, q.r * 0.18, 0.5, 20), [0, 0, -0.1], 1.6, 0.2, [Math.PI / 2, 0, 0], gr);
    add(new THREE.TorusGeometry(q.r * 0.55, 0.01, 6, 40), [0, 0, 0.09], 1.8, 0, undefined, gr);
    return gr;
  });
  add(box(2.6, 2.4, 0.04), [0.2, -0.2, -0.38], 0.35, 0.14);
  an(gs[0], [-0.5, 0.55, 0.1], "call", "day 1");
  an(gs[1], [0.2, 0.3, 0.1], "proposal", "day 3");
  an(gs[2], [0.25, -0.2, 0.1], "build", "weeks 2 to 6");
  an(gs[3], [-0.2, -0.1, 0.1], "launch", "you own it");
  an(gs[0], [0, 0, 0.2], "ratio", "20 : 13");
  return (t: number) => {
    const w = t * 0.35;
    gs[0].rotation.z = w;
    gs[1].rotation.z = -w * (20 / 13) + 0.12;
    gs[2].rotation.z = -w * 2 + 0.2;
    gs[3].rotation.z = w * 2.5 + 0.1;
  };
}

function mkDrive(k: Kit) {
  const { add, an, g } = k;
  add(rb(2.1, 0.26, 2.9, 0.06), [0, 0.13, 0], 0.5, 0.2);
  const pl = new THREE.Group(); pl.position.set(0, 0, 0.45); g.add(pl);
  const pls: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) pls.push(add(cyl(0.9, 0.9, 0.02, 64), [0, 0.06 + i * 0.06, 0], 1.0, 0.2, undefined, pl));
  for (let i = 0; i < 6; i++) add(new THREE.TorusGeometry(0.3 + i * 0.1, 0.004, 4, 64), [0, 0.19, 0], 1.6, 0, [Math.PI / 2, 0, 0], pl);
  const sp = add(cyl(0.16, 0.16, 0.26, 24), [0, 0.13, 0], 1.6, 0.25, undefined, pl);
  for (let i = 0; i < 6; i++) add(cyl(0.025, 0.025, 0.03, 8), [Math.cos((i / 6) * TAU) * 0.1, 0.27, Math.sin((i / 6) * TAU) * 0.1], 2, 0, undefined, pl);
  const arm = new THREE.Group(); arm.position.set(0.72, 0.16, -0.85); g.add(arm);
  add(cyl(0.12, 0.12, 0.24, 20), [0, 0, 0], 1.6, 0.25, undefined, arm);
  const ab = add(box(0.16, 0.02, 1.5), [-0.18, 0.04, 0.72], 1.5, 0.3, [0, 0.25, 0], arm);
  const hd = add(box(0.08, 0.04, 0.1), [-0.36, 0.04, 1.44], 2.4, 0.3, undefined, arm);
  const vc = add(box(0.5, 0.06, 0.36), [0.1, 0, -0.32], 1.3, 0.25, undefined, arm);
  add(box(1.8, 0.03, 1.1), [0, -0.03, -0.8], 1.0, 0.2);
  for (let i = 0; i < 7; i++) add(box(0.12, 0.05, 0.06), [-0.5 + i * 0.07, -0.02, -0.55], 2, 0);
  const sata = add(box(0.7, 0.1, 0.08), [-0.4, 0.1, -1.44], 1.6, 0.3);
  for (const [x, z] of [[-0.95, -1.35], [0.95, -1.35], [-0.95, 1.35], [0.95, 1.35]]) add(cyl(0.05, 0.05, 0.28, 10), [x, 0.13, z], 1.8, 0);
  an(pls[2], [0.6, 0.02, 0.5], "platter", "7200 rpm");
  an(hd, [0, 0, 0], "head", "reading");
  an(ab, [0, 0, 0], "actuator", "seek 4 ms");
  an(sp, [0, 0.13, 0], "spindle", "fdb");
  an(sata, [0, 0, 0], "sata", "6 Gb/s");
  an(vc, [0, 0, 0], "coil", "voice");
  an(pls[0], [-0.75, 0, 0.3], "projects", "7 stored");
  return (t: number) => { pl.rotation.y = t * 3; arm.rotation.y = 0.1 + Math.sin(t * 0.9) * 0.18 + Math.sin(t * 2.3) * 0.05; };
}

function mkMic(k: Kit) {
  const { add, an, g, wire } = k;
  const hd = wire(new THREE.SphereGeometry(0.62, 16, 12), [0, 1.35, 0], 0.32);
  add(new THREE.SphereGeometry(0.6, 24, 16), [0, 1.35, 0], 0.4, 0);
  const dia = add(cyl(0.36, 0.36, 0.02, 40), [0, 1.35, 0], 1.6, 0.3, [Math.PI / 2, 0, 0]);
  add(new THREE.TorusGeometry(0.38, 0.02, 8, 40), [0, 1.35, 0], 2, 0);
  add(cyl(0.05, 0.05, 0.5, 12), [0, 0.95, 0], 1.6, 0.2);
  const pts = [[0.3, 0], [0.42, 0.05], [0.45, 0.7], [0.62, 0.78], [0.62, 0.82]].map((q) => new THREE.Vector2(q[0], q[1]));
  const bd = add(new THREE.LatheGeometry(pts, 36), [0, 0, 0], 0.8, 0.1);
  add(cyl(0.3, 0.3, 0.3, 28), [0, -0.12, 0], 0.9, 0.22);
  for (let i = 0; i < 3; i++) add(cyl(0.03, 0.03, 0.2, 8), [Math.cos((i / 3) * TAU) * 0.12, -0.3, Math.sin((i / 3) * TAU) * 0.12], 2.2, 0);
  const pcb = add(box(0.24, 0.5, 0.02), [0, 0.38, 0], 1.6, 0.3);
  for (const y of [0.25, 0.45]) add(box(0.1, 0.08, 0.04), [0, y, 0.02], 2, 0.3);
  const ring = new THREE.Group(); ring.position.y = 0.55; g.add(ring);
  add(new THREE.TorusGeometry(0.95, 0.03, 8, 60), [0, 0.35, 0], 1.3, 0, [Math.PI / 2, 0, 0], ring);
  add(new THREE.TorusGeometry(0.95, 0.03, 8, 60), [0, -0.35, 0], 1.3, 0, [Math.PI / 2, 0, 0], ring);
  for (let i = 0; i < 4; i++) { const q = (i / 4) * TAU + 0.4; add(tube([[Math.cos(q) * 0.95, 0.35, Math.sin(q) * 0.95], [Math.cos(q + 0.3) * 0.55, 0, Math.sin(q + 0.3) * 0.55], [Math.cos(q) * 0.95, -0.35, Math.sin(q) * 0.95]], 0.008, 20), [0, 0, 0], 2, 0, undefined, ring); }
  an(dia, [0, 0, 0], "diaphragm", "1 inch");
  an(hd, [0.44, 0.44, 0], "grille", "mesh");
  an(bd, [0.45, 0.4, 0], "gain", "-12 dB");
  an(pcb, [0, 0, 0], "preamp", "class A");
  an(ring, [0.95, 0.35, 0], "mount", "shock");
  an(g, [0.12, -0.4, 0], "xlr", "3 pin");
  return (t: number) => { dia.scale.set(1, 1 + Math.sin(t * 22) * 0.6 * Math.max(0, Math.sin(t * 1.7)), 1); };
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
  return (t: number) => {
    rings.forEach((m, i) => { const u = (t * 0.45 + i / 3) % 1; m.position.y = f + 0.2 + u * 1.4; m.scale.setScalar(0.4 + u * 3.2); m.visible = u < 0.92; });
    hd.rotation.y = 0.4 + Math.sin(t * 0.3) * 0.1;
  };
}

const MK: [(k: Kit) => (t: number) => void, string, [string, string], [number, number]][] = [
  [mkSwitch, "key.switch", ["every project", "starts with a keypress"], [0.32, 0.7]],
  [mkLaptop, "site.html", ["loads in 0.8 s", "on any screen"], [0.38, -0.5]],
  [mkPhone, "app.apk", ["works offline", "iOS and Android"], [0.12, -0.55]],
  [mkServer, "api.sock", ["2.1k requests/s", "no downtime"], [0.55, -0.55]],
  [mkLock, "lock.pem", ["5 of 5 pins", "found, then fixed"], [0.18, 0.7]],
  [mkGears, "build.yml", ["four steps", "no surprises"], [0.2, -0.35]],
  [mkDrive, "archive.tar", ["7 projects", "all shipped"], [0.62, 0.55]],
  [mkMic, "voice.wav", ["client quotes", "samples for now"], [0.15, 0.4]],
  [mkDish, "uplink.tx", ["replies within", "one day"], [0.16, -0.6]],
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
  return MK.map(([fn, file, lore, rot], si) => {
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
    o.add(bxl);
    const R = (sz.length() * s) / 2;
    k.sh.uY0.value = -R * 1.1; k.sh.uY1.value = R * 1.1;
    o.visible = false;
    return { o, sh: k.sh, a: k.a, file, lore, tick, rot, box: bxs.multiplyScalar(0.5), ex, pm, md };
  });
}

const cf = { current: 0 };
const vel = { current: 0 };
const ms = { x: 0, y: 0, tx: 0, ty: 0, px: -1, py: -1 };
const POS: [number, number][] = [[0.05, 0], [-0.3, 0.05], [0.42, -0.04], [-0.22, 0.08], [0.34, 0], [-0.12, 0.05], [0.38, 0.1], [-0.28, 0], [0.18, 0.06]];

function Specimens({ specs, fl, mob }: { specs: Spec[]; fl: boolean; mob: boolean }) {
  const { scene, gl } = useThree();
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
      const [px0, py0] = POS[i];
      const mv = st.reduce ? 0 : 1;
      s.o.position.set(mob ? 0 : px0 - d * 1.8 * mv, (mob ? 0 : py0) + d * 0.7 * mv + Math.sin(t * 0.5 + i) * 0.04, 0);
      s.o.rotation.set(
        s.rot[0] + Math.sin(t * 0.13 + i * 2) * 0.08 + ms.y * 0.12,
        s.rot[1] + Math.sin(t * 0.19 + i) * 0.5 + d * 2.2 * mv + ms.x * 0.35,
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
    else c.setViewOffset(W, H, -W * 0.17, H * 0.01, W, H);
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
      const minX = (mob ? 6 : W * 0.46) - ocx, maxX = W - 150 - ocx, minY = (mob ? 175 : 90) - ocy, maxY = (mob ? H * 0.56 : H - 110) - ocy;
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
      if (ai < 5) {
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
