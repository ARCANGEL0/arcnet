"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { st, sub } from "@/lib/st";

type Th = "light" | "dark";
const BG = { light: "#E9E9E7", dark: "#000000" };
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

type Dec = { p: THREE.Vector3; kind: Kind; tag: string; to: number };
const DEC: Dec[] = (() => {
  const r = rnd(7);
  const out: Dec[] = [];
  const kinds: Kind[] = ["puck", "drum", "stack", "puck"];
  ROUTE.forEach((h, i) => {
    for (let k = 0; k < 3; k++) {
      const sgn = k % 2 ? 1 : -1;
      const u = h.u + (r() - 0.3) * 6;
      const v = h.v + sgn * (3.6 + r() * 3.2);
      out.push({ p: uv2(u, v), kind: kinds[Math.floor(r() * 4)], tag: `[${Math.floor(100 + r() * 900)},${Math.floor(400 + r() * 1100)}]`, to: i });
    }
  });
  return out;
})();

const ICE = [1, 3, 6];

const mkCanvas = (w: number, h: number, f: (x: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  f(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

type Pal = { ink: string; inv: string; wire: string; hot: string; pk: string; body: string; top: string; dim: string; floor: string; line: string };
const PAL: Record<Th, Pal> = {
  light: { ink: "#141414", inv: "#ffffff", wire: "#ffffff", hot: "#141414", pk: "#ffffff", body: "#1a1a1a", top: "#f4f4f2", dim: "#8a8a8a", floor: "#EDEDEB", line: "#D9D9D6" },
  dark: { ink: "#ff8c2e", inv: "#000000", wire: "#8a4510", hot: "#ff8c2e", pk: "#ffd2a8", body: "#000000", top: "#ff8c2e", dim: "#7a3c0c", floor: "#070401", line: "#6a340a" },
};

const hexTex = (txt: string, p: Pal) => mkCanvas(128, 128, (x) => {
  x.beginPath();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; x.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); }
  x.closePath();
  x.fillStyle = p.inv; x.fill();
  x.lineWidth = 5; x.strokeStyle = p.ink; x.stroke();
  x.fillStyle = p.ink; x.font = "700 44px monospace"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 64, 68);
});

const tagTex = (txt: string, p: Pal, w = 512) => mkCanvas(w, 64, (x) => {
  x.font = "700 30px monospace";
  const tw = x.measureText(txt).width + 36;
  x.fillStyle = p.ink; x.fillRect(0, 6, tw, 52);
  x.fillStyle = p.inv; x.fillText(txt, 18, 43);
  x.strokeStyle = p.ink; x.lineWidth = 3; x.strokeRect(tw + 8, 18, 28, 28);
});

const smallTex = (txt: string, p: Pal) => mkCanvas(256, 48, (x) => {
  x.fillStyle = p.dim; x.font = "500 26px monospace"; x.fillText(txt, 4, 34);
});

const sprite = (t: THREE.Texture, w: number, h: number) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
  s.scale.set(w, h, 1);
  s.center.set(0, 0.5);
  return s;
};

const wireVs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const wireFs = `uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform float uP;uniform float uT;uniform float uO;varying vec2 vUv;
void main(){float x=vUv.x;float lit=step(x,uP);
float q=fract(x*4.-uT*.5);float pk=smoothstep(0.,.015,q)*(1.-smoothstep(.015,.05,q));
float head=exp(-abs(x-uP)*60.)*step(.001,uP)*step(uP,.999);
vec3 c=mix(uA,uB,lit);c=mix(c,uC,clamp(pk*lit+head,0.,1.));
gl_FragColor=vec4(c,uO);}`;

const curve = (a: THREE.Vector3, b: THREE.Vector3, bend: number) => {
  const m = a.clone().add(b).multiplyScalar(0.5);
  const d = b.clone().sub(a);
  const n = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(d.length() * bend);
  m.add(n);
  return new THREE.QuadraticBezierCurve3(a.clone().setY(0.06), m.setY(0.06), b.clone().setY(0.06));
};

const traceVs = `attribute float aD;varying float vD;varying vec2 vUv;void main(){vD=aD;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const traceFs = `uniform vec3 uC;uniform float uW;uniform float uT;varying float vD;
void main(){float r=uW*9.;if(vD>r)discard;float e=1.-smoothstep(r-.6,r,vD);float fl=.75+.25*step(.5,fract(sin(floor(uT*14.)+vD*3.)*43758.5));
gl_FragColor=vec4(uC,(.55+.45*e)*fl*min(1.,uW*3.));}`;

const ringFs = `uniform vec3 uC;uniform float uO;uniform float uT;uniform float uDash;varying vec2 vUv;
void main(){vec2 p=vUv-.5;float a=atan(p.y,p.x)/6.2832+.5;float d=uDash>0.?step(.45,fract(a*uDash+uT*.05)):1.;gl_FragColor=vec4(uC,uO*d);}`;

function buildTraces(o: THREE.Vector3, seed: number) {
  const r = rnd(seed);
  const pos: number[] = [], dist: number[] = [], uvs: number[] = [], idx: number[] = [];
  const ends: THREE.Vector3[] = [];
  const W = 0.035;
  const dirs = Array.from({ length: 8 }, (_, i) => new THREE.Vector3(Math.cos((i * Math.PI) / 4), 0, Math.sin((i * Math.PI) / 4)));
  const seg = (a: THREE.Vector3, b: THREE.Vector3, d0: number) => {
    const d = b.clone().sub(a);
    const len = d.length();
    const n = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(W);
    const base = pos.length / 3;
    for (const [q, dd] of [[a.clone().add(n), d0], [a.clone().sub(n), d0], [b.clone().add(n), d0 + len], [b.clone().sub(n), d0 + len]] as [THREE.Vector3, number][]) {
      pos.push(q.x, 0.025, q.z); dist.push(dd); uvs.push(0, 0);
    }
    idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    return d0 + len;
  };
  const sq = (c: THREE.Vector3, d0: number) => {
    const s = 0.13;
    const base = pos.length / 3;
    for (const [dx, dz] of [[-s, -s], [s, -s], [-s, s], [s, s]]) { pos.push(c.x + dx, 0.026, c.z + dz); dist.push(d0); uvs.push(0, 0); }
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
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  return { g, ends };
}

function nodeMesh(kind: Kind, p: Pal, dark: boolean, big = 1) {
  const g = new THREE.Group();
  const body = dark ? new THREE.MeshBasicMaterial({ color: "#000" }) : new THREE.MeshStandardMaterial({ color: p.body, roughness: 0.45, metalness: 0.2 });
  const lite = new THREE.MeshBasicMaterial({ color: p.top, toneMapped: false });
  const edge = (geo: THREE.BufferGeometry, m: THREE.Object3D) => { if (dark) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: p.ink }))); };
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number, e = true) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; if (e) edge(geo, m); g.add(m); return m; };
  if (kind === "stack") {
    add(new THREE.BoxGeometry(0.75, 1.15, 0.75), body, 0.575);
    for (const y of [0.45, 0.7, 0.95]) {
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.02), lite); s1.position.set(0, y, 0.38); g.add(s1);
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.5), lite); s2.position.set(0.38, y, 0); g.add(s2);
    }
  } else if (kind === "drum") {
    add(new THREE.CylinderGeometry(0.48, 0.48, 0.55, 28), dark ? body : new THREE.MeshStandardMaterial({ color: "#f2f2f0", roughness: 0.4 }), 0.3);
    add(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 28), dark ? lite : body, 0.36, false);
    add(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 28), dark ? lite : body, 0.16, false);
  } else if (kind === "puck") {
    add(new THREE.CylinderGeometry(0.42, 0.46, 0.22, 28), body, 0.11);
    const t = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 32), lite); t.rotation.x = -Math.PI / 2; t.position.y = 0.225; g.add(t);
  } else if (kind === "lock") {
    add(new THREE.CylinderGeometry(0.62, 0.66, 0.3, 6), body, 0.15);
    const sh = new THREE.Shape();
    sh.moveTo(0, 0.42); sh.lineTo(0.34, 0.28); sh.lineTo(0.34, 0); sh.quadraticCurveTo(0.34, -0.3, 0, -0.42); sh.quadraticCurveTo(-0.34, -0.3, -0.34, 0); sh.lineTo(-0.34, 0.28); sh.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), lite); m.position.set(0, 0.85, 0); m.rotation.y = Math.PI / 4; g.add(m);
  } else {
    add(new THREE.CylinderGeometry(0.95, 1.05, 0.35, 6), body, 0.175);
    add(new THREE.CylinderGeometry(0.62, 0.7, 0.5, 6), body, 0.6);
    const t = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 6), lite); t.rotation.x = -Math.PI / 2; t.position.y = 0.86; g.add(t);
    const t2 = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.04, 6), lite); t2.rotation.x = -Math.PI / 2; t2.position.y = 0.355; g.add(t2);
  }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.95, 32), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: dark ? 0 : 0.14, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; g.add(sh);
  g.scale.setScalar(big);
  return g;
}

const floorVs = `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const floorFs = `uniform vec3 uA;uniform vec3 uL;uniform vec3 uBg;uniform vec3 uCam;uniform vec3 uFoc;varying vec3 vW;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 g=vW.xz/2.;vec2 f=fract(g);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
float ln=1.-smoothstep(.006,.02,e);float bev=smoothstep(.02,.05,e)*(1.-smoothstep(.05,.09,e));
vec3 c=uA*(.975+h(floor(g))*.04);c+=bev*.012;c=mix(c,uL,ln);
float fd=length(vW.xz-uFoc.xz);c*=1.-smoothstep(10.,34.,fd)*.06;
float d=length(vW-uCam);c=mix(c,uBg,smoothstep(34.,90.,d));
gl_FragColor=vec4(c,1.);}`;

const cf = { current: 0 };
const foc = { current: new THREE.Vector3() };
const vel = { current: 0 };

function Net({ th, mob }: { th: Th; mob: boolean }) {
  const dark = th === "dark";
  const { scene } = useThree();
  const built = useMemo(() => {
    const p = PAL[th];
    const root = new THREE.Group();
    const floorM = new THREE.ShaderMaterial({
      vertexShader: floorVs, fragmentShader: floorFs,
      uniforms: { uA: { value: new THREE.Color(p.floor) }, uL: { value: new THREE.Color(p.line) }, uBg: { value: new THREE.Color(BG[th]) }, uCam: { value: new THREE.Vector3() }, uFoc: { value: new THREE.Vector3() } },
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), floorM);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(RP[4].x, 0, RP[4].z);
    root.add(floor);

    const mkWire = (c: THREE.Curve<THREE.Vector3>, rad: number, main: boolean) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: wireVs, fragmentShader: wireFs, transparent: true, depthWrite: false,
        uniforms: { uA: { value: new THREE.Color(p.wire) }, uB: { value: new THREE.Color(p.hot) }, uC: { value: new THREE.Color(p.pk) }, uP: { value: 0 }, uT: { value: 0 }, uO: { value: main ? 1 : 0.85 } },
      });
      root.add(new THREE.Mesh(new THREE.TubeGeometry(c, mob ? 40 : 64, rad, mob ? 4 : 6, false), m));
      return m;
    };
    const routeW = ROUTE.slice(1).map((_, i) => mkWire(curve(RP[i], RP[i + 1], i % 2 ? 0.18 : -0.18), 0.04, true));
    const sideW: THREE.ShaderMaterial[] = [];
    const r = rnd(3);
    DEC.forEach((d, i) => {
      sideW.push(mkWire(curve(RP[d.to], d.p, (r() - 0.5) * 0.5), 0.02, false));
      if (i % 3 === 2) sideW.push(mkWire(curve(DEC[i - 1].p, d.p, 0.2), 0.02, false));
    });

    const nodes = ROUTE.map((h, i) => {
      const g = nodeMesh(h.kind, p, dark, h.kind === "core" ? 1.15 : 1.2);
      g.position.copy(RP[i]);
      root.add(g);
      const hx = sprite(hexTex(h.code, p), 0.9, 0.9);
      hx.center.set(0.5, 0.5);
      hx.position.set(RP[i].x, h.kind === "core" ? 2.4 : 2.1, RP[i].z);
      root.add(hx);
      const tg = sprite(tagTex(`${h.nm} 75/75`, p), 3.2, 0.4);
      tg.position.set(RP[i].x + 0.9, 1.25, RP[i].z + 0.9);
      tg.material.opacity = 0;
      root.add(tg);
      return { g, tg };
    });
    DEC.forEach((d) => {
      const g = nodeMesh(d.kind, p, dark, 0.85);
      g.position.copy(d.p);
      root.add(g);
      const s = sprite(smallTex(d.tag, p), 1.6, 0.3);
      s.position.set(d.p.x + 0.55, 0.35, d.p.z + 0.55);
      root.add(s);
    });

    const ice = ICE.map((k, j) => {
      const a = RP[k], b = RP[k + 1];
      const m = a.clone().lerp(b, 0.5);
      const n = mob ? 500 : 900;
      const pos = new Float32Array(n * 3), rs = new Float32Array(n);
      const rr = rnd(20 + j);
      for (let q = 0; q < n; q++) { pos[q * 3] = (rr() - 0.5) * 2.6; pos[q * 3 + 1] = rr() * 2.2; pos[q * 3 + 2] = (rr() - 0.5) * 0.08; rs[q] = rr(); }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      gg.setAttribute("aR", new THREE.BufferAttribute(rs, 1));
      const pm = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { uC: { value: new THREE.Color(p.ink) }, uT: { value: 0 }, uO: { value: 1 } },
        vertexShader: `attribute float aR;uniform float uT;varying float vA;void main(){vec3 q=position;q.y+=fract(aR*13.+uT*.15*(.5+aR))*.25;vA=step(.35,fract(aR*91.+floor(uT*8.+aR*20.)*.37));vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(2.+aR*2.5)*(12./-mv.z);}`,
        fragmentShader: `uniform vec3 uC;uniform float uO;varying float vA;void main(){gl_FragColor=vec4(uC,vA*uO);}`,
      });
      const pts = new THREE.Points(gg, pm);
      pts.position.copy(m);
      const dd = b.clone().sub(a);
      pts.rotation.y = -Math.atan2(dd.z, dd.x) + Math.PI / 2;
      root.add(pts);
      const lb = sprite(tagTex("ICE_WALL 75/75", p), 2.6, 0.32);
      lb.position.set(m.x + 1.4, 2.4, m.z + 0.2);
      root.add(lb);
      return { k, pm, lb };
    });

    const hacks = ROUTE.map((h, i) => {
      const { g, ends } = buildTraces(RP[i], 40 + i * 7);
      const tm = new THREE.ShaderMaterial({ vertexShader: traceVs, fragmentShader: traceFs, transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color(p.ink) }, uW: { value: 0 }, uT: { value: 0 } } });
      root.add(new THREE.Mesh(g, tm));
      const labs = ends.slice(0, mob ? 3 : 6).map((e, j) => {
        const s = sprite(smallTex(`0x${(0xd5e7a0 + i * 4099 + j * 977).toString(16)}`, p), 1.3, 0.24);
        s.position.set(e.x + 0.2, 0.2, e.z);
        s.material.opacity = 0;
        root.add(s);
        return s;
      });
      const rings = [1.5, 2.3].map((rad, j) => {
        const rm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: wireVs, fragmentShader: ringFs, uniforms: { uC: { value: new THREE.Color(p.ink) }, uO: { value: 0 }, uT: { value: 0 }, uDash: { value: j ? 24 : 0 } } });
        const m = new THREE.Mesh(new THREE.RingGeometry(rad, rad + (j ? 0.05 : 0.09), 72, 1), rm);
        m.rotation.x = -Math.PI / 2;
        m.position.set(RP[i].x, 0.03, RP[i].z);
        root.add(m);
        return { m, rm };
      });
      const bm = new THREE.MeshBasicMaterial({ color: p.ink, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 9, 6, 1, true), bm);
      beam.position.set(RP[i].x, 4.5, RP[i].z);
      root.add(beam);
      return { tm, labs, rings, bm, beam };
    });

    if (!dark) {
      root.add(new THREE.HemisphereLight("#ffffff", "#bdbdbd", 1.6));
      const dl = new THREE.DirectionalLight("#ffffff", 1.4);
      dl.position.set(-6, 12, 4);
      root.add(dl);
    }
    return { root, floorM, routeW, sideW, nodes, ice, hacks };
  }, [th, mob, dark]);

  useEffect(() => {
    scene.add(built.root);
    return () => {
      scene.remove(built.root);
      built.root.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mt = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((x) => { (x as THREE.SpriteMaterial).map?.dispose(); x.dispose(); });
      });
    };
  }, [built, scene]);

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    const f = cl(cf.current, 0, ROUTE.length - 1);
    built.floorM.uniforms.uCam.value.copy(camera.position);
    built.floorM.uniforms.uFoc.value.copy(foc.current);
    built.routeW.forEach((m, i) => { m.uniforms.uP.value = cl(f - i); m.uniforms.uT.value = t; });
    built.sideW.forEach((m) => { m.uniforms.uT.value = t; });
    built.nodes.forEach((n, i) => {
      const w = cl(1 - Math.abs(f - i) * 1.6);
      (n.tg.material as THREE.SpriteMaterial).opacity = w;
      n.g.position.y = Math.sin(t * 2 + i) * 0.02 * w;
    });
    built.ice.forEach(({ k, pm, lb }) => {
      const o = 1 - sm(cl((f - k - 0.35) * 3));
      pm.uniforms.uT.value = t;
      pm.uniforms.uO.value = o;
      (lb.material as THREE.SpriteMaterial).opacity = o;
    });
    built.hacks.forEach((h, i) => {
      const w = sm(cl(1 - Math.abs(f - i) * 1.25));
      h.tm.uniforms.uW.value = w;
      h.tm.uniforms.uT.value = t;
      h.labs.forEach((s, j) => { (s.material as THREE.SpriteMaterial).opacity = cl(w * 2 - 1 - j * 0.05) * (0.7 + 0.3 * Math.sin(t * 9 + j)); });
      h.rings.forEach(({ m, rm }, j) => {
        rm.uniforms.uO.value = w * (j ? 0.7 : 0.9);
        rm.uniforms.uT.value = t;
        m.rotation.z = t * (j ? -0.25 : 0.4);
        m.scale.setScalar(0.6 + 0.4 * w);
      });
      h.bm.opacity = w * (0.55 + 0.45 * Math.abs(Math.sin(t * 23 + i)));
      h.beam.scale.set(1 + Math.sin(t * 40) * 0.3, Math.max(0.001, w), 1 + Math.sin(t * 40) * 0.3);
      h.beam.position.y = 4.5 * w;
    });
  });
  return null;
}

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
const pFs = `uniform sampler2D tD;uniform vec2 uRes;uniform float uS;uniform float uDk;uniform float uT;varying vec2 vUv;
float bay(vec2 p){int x=int(mod(p.x,4.)),y=int(mod(p.y,4.));int i=x+y*4;
float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (m[i]+.5)/16.;}
float h(float n){return fract(sin(n)*43758.5453);}
void main(){vec2 uv=vUv;float band=floor(uv.y*28.+floor(uT*18.)*7.);float g=step(.82,h(band))*uS;uv.x+=(h(band+3.)-.5)*.06*g;
float o=uS*.012;vec3 c=vec3(texture2D(tD,uv+vec2(o,0.)).r,texture2D(tD,uv).g,texture2D(tD,uv-vec2(o,0.)).b);
if(uDk>.5){float l=dot(c,vec3(.299,.587,.114));l=smoothstep(.03,.5,l);vec2 px=floor(vUv*uRes);c=mix(vec3(0.),vec3(1.,.549,.18),step(bay(px),l));}
gl_FragColor=vec4(c,1.);}`;

function Post({ dark, mob }: { dark: boolean; mob: boolean }) {
  const { gl, size, scene, camera } = useThree();
  const rt = useMemo(() => new THREE.WebGLRenderTarget(4, 4, { samples: dark ? 0 : 4 }), [dark]);
  const q = useMemo(() => {
    const m = new THREE.ShaderMaterial({ vertexShader: pVs, fragmentShader: pFs, uniforms: { tD: { value: rt.texture }, uRes: { value: new THREE.Vector2() }, uS: { value: 0 }, uDk: { value: 0 }, uT: { value: 0 } }, depthTest: false, depthWrite: false });
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
    return { s, m, c: new THREE.Camera() };
  }, [rt]);
  useEffect(() => () => rt.dispose(), [rt]);
  useFrame(({ clock }) => {
    const glitch = mob || st.reduce ? 0 : cl((vel.current - 0.35) * 0.9);
    if (!dark && glitch < 0.01) { gl.setRenderTarget(null); gl.render(scene, camera); return; }
    const dpr = gl.getPixelRatio();
    const w = dark ? Math.max(1, Math.floor(size.width / 3)) : Math.floor(size.width * dpr);
    const h = dark ? Math.max(1, Math.floor(size.height / 3)) : Math.floor(size.height * dpr);
    if (rt.width !== w || rt.height !== h) {
      rt.setSize(w, h);
      rt.texture.minFilter = rt.texture.magFilter = dark ? THREE.NearestFilter : THREE.LinearFilter;
    }
    q.m.uniforms.uRes.value.set(w, h);
    q.m.uniforms.uS.value = glitch;
    q.m.uniforms.uDk.value = dark ? 1 : 0;
    q.m.uniforms.uT.value = clock.elapsedTime;
    gl.setRenderTarget(rt);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(q.s, q.c);
  }, 1);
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

function Scene({ th, mob }: { th: Th; mob: boolean }) {
  const { scene, invalidate } = useThree();
  useEffect(() => {
    scene.background = new THREE.Color(BG[th]);
    invalidate();
  }, [th, scene, invalidate]);
  return (
    <>
      <Net th={th} mob={mob} />
      <Rig mob={mob} />
      <Post dark={th === "dark"} mob={mob} />
      <Wake />
    </>
  );
}

export default function World() {
  const [th, setTh] = useState<Th>("light");
  const [mob, setMob] = useState(false);
  const [red, setRed] = useState(false);
  useEffect(() => {
    const read = () => setTh(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const rq = matchMedia("(prefers-reduced-motion: reduce)");
    setMob(matchMedia("(max-width: 900px)").matches);
    setRed(rq.matches);
    st.reduce = rq.matches;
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
        <Scene th={th} mob={mob} />
      </Canvas>
    </div>
  );
}
