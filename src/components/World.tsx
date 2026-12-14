"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { st, sub } from "@/lib/st";

type Th = "light" | "dark";
type V3 = [number, number, number];

const W = 2.2, H = 5.2, D = 0.44, NX = 7, NY = 16, MID = 2.7, CY = 3.4;
const BG = { light: "#ECECEC", dark: "#000000" };

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

type Shard = { geo: THREE.ExtrudeGeometry; cx: number; cy: number; dir: THREE.Vector3; ax: THREE.Vector3; dl: number; qr: THREE.Quaternion };

const SH: Shard[] = (() => {
  const r = rnd(11);
  const P: [number, number][][] = [];
  for (let j = 0; j <= NY; j++) {
    P.push([]);
    for (let i = 0; i <= NX; i++) {
      const edge = i === 0 || i === NX || j === 0 || j === NY;
      const jx = edge ? 0 : (r() - 0.5) * 0.7 * (W / NX);
      const jy = edge ? 0 : (r() - 0.5) * 0.7 * (H / NY);
      P[j].push([-W / 2 + (i * W) / NX + jx, (j * H) / NY + jy]);
    }
  }
  const out: Shard[] = [];
  const add = (t: [number, number][]) => {
    const cx = (t[0][0] + t[1][0] + t[2][0]) / 3;
    const cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
    const s = new THREE.Shape(t.map(([x, y]) => new THREE.Vector2(x - cx, y - cy)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false });
    geo.translate(0, 0, -D / 2);
    const dir = new THREE.Vector3(r() - 0.5, (r() - 0.5) * 0.8, r() - 0.5).normalize();
    const ax = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    const qr = new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6.28, r() * 6.28, r() * 6.28));
    out.push({ geo, cx, cy, dir, ax, dl: r(), qr });
  };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i];
    if (r() > 0.5) { add([a, b, c]); add([a, c, d]); } else { add([a, b, d]); add([b, c, d]); }
  }
  return out;
})();

const N = SH.length;
const order = SH.map((s, i) => i).sort((a, b) => Math.round(SH[a].cy * 3) - Math.round(SH[b].cy * 3) || SH[a].cx - SH[b].cx);

type Form = { p: V3[]; q: THREE.Quaternion[] };

const fill = (inside: (x: number, y: number) => boolean, bw: number, bh: number): [number, number][] => {
  let s = 0.5;
  let pts: [number, number][] = [];
  while (s > 0.05) {
    pts = [];
    for (let y = -bh; y <= bh; y += s) for (let x = -bw; x <= bw; x += s) if (inside(x, y)) pts.push([x, y]);
    if (pts.length >= N) break;
    s *= 0.94;
  }
  const pick: [number, number][] = [];
  for (let k = 0; k < N; k++) pick.push(pts[Math.floor((k * pts.length) / N)]);
  return pick.sort((a, b) => Math.round(a[1] * 3) - Math.round(b[1] * 3) || a[0] - b[0]);
};

const flat = (pts: [number, number][], tilt = 0.08): Form => {
  const r = rnd(5);
  const p: V3[] = new Array(N);
  const q: THREE.Quaternion[] = new Array(N);
  order.forEach((si, k) => {
    p[si] = [pts[k][0], pts[k][1] + MID, (r() - 0.5) * 0.25];
    q[si] = new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * tilt, (r() - 0.5) * tilt, (r() - 0.5) * tilt * 2));
  });
  return { p, q };
};

const tri = (x: number, y: number, k: number) => {
  const ty = 2.1 * k, by = -2.4 * k, hw = 2.7 * k;
  if (y > ty || y < by) return false;
  return Math.abs(x) <= hw * ((y - by) / (ty - by));
};
const shield = (x: number, y: number, k: number) => {
  if (y > 1.9 * k || y < -2.2 * k) return false;
  const w = y > 0 ? 1.8 * k : 1.8 * k * ((y + 2.2 * k) / (2.2 * k));
  return Math.abs(x) <= w;
};

const FORMS: Record<string, Form> = {
  core: (() => {
    const r = rnd(21);
    const p: V3[] = [];
    const q: THREE.Quaternion[] = [];
    for (let i = 0; i < N; i++) {
      const u = ((i + r() * 0.8) / N) * Math.PI * 2;
      const R = 2.05 + 0.32 * Math.sin(3 * u);
      const tb = 0.16 + 0.46 * Math.pow(Math.abs(Math.sin(2 * u + 0.7)), 1.5);
      const v = r() * Math.PI * 2;
      const rr = tb * Math.sqrt(r());
      p.push([(R + rr * Math.cos(v)) * Math.cos(u), CY + (R + rr * Math.cos(v)) * Math.sin(u), rr * Math.sin(v) + 0.55 * Math.sin(2 * u)]);
      q.push(new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * Math.PI, r() * Math.PI, u + r())));
    }
    return { p, q };
  })(),
  web: flat(fill((x, y) => Math.abs(x) < 2.6 && Math.abs(y) < 1.7 && !(Math.abs(x) < 2.12 && y < 0.95 && y > -1.25), 2.7, 1.8)),
  app: flat(fill((x, y) => Math.abs(x) < 1.1 && Math.abs(y) < 2.05 && !(Math.abs(x) < 0.74 && y < 1.6 && y > -1.55), 1.2, 2.1)),
  api: flat(fill((x, y) => Math.abs(x) < 2.3 && [1.25, 0, -1.25].some((c) => Math.abs(y - c) < 0.4) && ![1.25, 0, -1.25].some((c) => Math.hypot(x - 1.75, y - c) < 0.17), 2.4, 1.7)),
  sec: flat(fill((x, y) => shield(x, y, 1) && !shield(x, y + 0.15, 0.7), 1.9, 2.3)),
  steps: flat(fill((x, y) => { const u = (x + 2.6) / 1.3; const k = Math.floor(u); return k >= 0 && k < 4 && u - k < 0.78 && y > -2 && y < -2 + 1.0 * (k + 1); }, 2.7, 2.1), 0.04),
  tri: flat(fill((x, y) => tri(x, y, 1) && !tri(x, y + 0.2, 0.66), 2.8, 2.5), 0.05),
  vortex: (() => {
    const r = rnd(9);
    const p: V3[] = [];
    const q: THREE.Quaternion[] = [];
    for (let i = 0; i < N; i++) {
      const a = i * 2.39996;
      const rad = 1.1 + Math.sqrt(i / N) * 3.4;
      p.push([Math.cos(a) * rad, 0.7 + Math.sin(a * 3) * 0.12 + r() * 0.2, Math.sin(a) * rad]);
      q.push(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + (r() - 0.5) * 0.3, 0, a)));
    }
    return { p, q };
  })(),
};

const BURST: V3[] = SH.map((s, i) => {
  const k = 2.4 + rnd(i + 3)() * 3;
  return [s.dir.x * k, MID + s.dir.y * k, s.dir.z * k];
});

type Key = { f: string; gx: number; gy: number; cam: V3; look: V3; my?: number };
const KEYS: Record<string, Key> = {
  hero: { f: "core", gx: 0, gy: -0.3, cam: [-1.4, 3.1, 18], look: [-3.1, 2.9, 0] },
  s0: { f: "web", gx: 0, gy: 0, cam: [2.2, 3, 17.5], look: [1.2, 2.7, 0] },
  s1: { f: "app", gx: 0, gy: 0, cam: [0.2, 2.7, 17], look: [1.1, 2.7, 0] },
  s2: { f: "api", gx: 0, gy: 0, cam: [2.2, 3.2, 17.5], look: [1.2, 2.7, 0] },
  s3: { f: "sec", gx: 0, gy: 0, cam: [0.2, 2.5, 17], look: [1.1, 2.7, 0] },
  steps: { f: "steps", gx: 0, gy: 0.18, cam: [-3, 2.4, 17.5], look: [-1.7, 1.25, 0] },
  work: { f: "tri", gx: 0, gy: 0.35, cam: [-3, 1.4, 24], look: [-5, 0.6, 0], my: 3.2 },
  revs: { f: "vortex", gx: 0, gy: 0, cam: [0, 5.2, 15], look: [0, 0.4, 0], my: 2.6 },
  contact: { f: "core", gx: 0, gy: 0.4, cam: [-3.4, 2.2, 26], look: [-4.9, 1.3, 0], my: 4.2 },
};

const sm = (t: number) => t * t * (3 - 2 * t);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const coneG = new THREE.ConeGeometry(0.26, 0.5, 3);
const lineV = new THREE.BoxGeometry(0.012, 7.6, 0.012);
const lineH = new THREE.BoxGeometry(8.4, 0.012, 0.012);
const tick = new THREE.BoxGeometry(0.16, 0.012, 0.012);

function Core({ th, wt }: { th: Th; wt: { current: number } }) {
  const g = useRef<THREE.Group>(null);
  const tri = useRef<THREE.Mesh>(null);
  const sz = useRef(0);
  const dark = th === "dark";
  useFrame(({ clock }, dt) => {
    sz.current += (wt.current - sz.current) * Math.min(1, dt * 5);
    const k = sm(Math.max(0, Math.min(1, sz.current)));
    if (g.current) { g.current.scale.setScalar(Math.max(0.0001, k)); g.current.visible = k > 0.01; }
    if (tri.current && !st.reduce) tri.current.rotation.y = clock.elapsedTime * 0.8;
  });
  const ink = dark ? "#ff8c2e" : "#141414";
  return (
    <group ref={g} position={[0, CY, 0]}>
      <mesh>
        <sphereGeometry args={[1.05, 64, 48]} />
        <meshPhysicalMaterial color={dark ? "#555" : "#ffffff"} transmission={dark ? 0 : 1} thickness={1.4} roughness={dark ? 0.3 : 0.04} ior={1.45} clearcoat={1} envMapIntensity={dark ? 1 : 1.4} metalness={0} />
      </mesh>
      <mesh ref={tri} geometry={coneG} rotation-z={Math.PI}>
        <meshStandardMaterial color={ink} emissive={ink} emissiveIntensity={dark ? 1 : 0.15} roughness={0.4} />
      </mesh>
      <mesh geometry={lineV}><meshBasicMaterial color={ink} transparent opacity={0.55} /></mesh>
      <mesh geometry={lineH}><meshBasicMaterial color={ink} transparent opacity={0.55} /></mesh>
      {[-3.6, 3.6].map((y) => <mesh key={y} geometry={tick} position={[0, y, 0]}><meshBasicMaterial color={ink} /></mesh>)}
      {[-4, 4].map((x) => <mesh key={x} geometry={tick} position={[x, 0, 0]} rotation-z={Math.PI / 2}><meshBasicMaterial color={ink} /></mesh>)}
    </group>
  );
}

function Shards({ th }: { th: Th }) {
  const grp = useRef<THREE.Group>(null);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const t0 = useRef(-1);
  const cur = useRef({ gx: 0, gy: 0 });
  const wt = useRef(1);
  const mats = useMemo(() => {
    const gloss = new THREE.MeshPhysicalMaterial({ color: th === "dark" ? "#7a7a7a" : "#0a0a0b", roughness: th === "dark" ? 0.42 : 0.14, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5 });
    const cut = th === "dark"
      ? new THREE.MeshStandardMaterial({ color: "#2a1400", emissive: "#ff8c2e", emissiveIntensity: 0.55, roughness: 0.5 })
      : new THREE.MeshStandardMaterial({ color: "#e4e4e4", roughness: 0.55, metalness: 0 });
    return [gloss, cut];
  }, [th]);
  const tq = useMemo(() => new THREE.Quaternion(), []);
  const sq = useMemo(() => new THREE.Quaternion(), []);
  useFrame(({ clock }, dt) => {
    if (t0.current < 0) t0.current = clock.elapsedTime;
    const intro = (st.reduce ? 1 : Math.min(1, (clock.elapsedTime - t0.current) / 2.6));
    const bs = st.bs;
    const f = Math.max(0, Math.min(bs.length - 1, st.f));
    const i = Math.floor(f);
    const ka = KEYS[bs[i]] ?? KEYS.hero;
    const kb = KEYS[bs[Math.min(bs.length - 1, i + 1)]] ?? ka;
    const t = f - i;
    const A = FORMS[ka.f], B = FORMS[kb.f];
    const amp = ka.f === kb.f ? 0 : ka.f === "core" || kb.f === "core" ? 2.2 : 1.5;
    const time = st.reduce ? 0 : clock.elapsedTime;
    const vort = (ka.f === "vortex" ? 1 - sm(t) : 0) + (kb.f === "vortex" ? sm(t) : 0);
    const cw = (ka.f === "core" ? 1 - sm(t) : 0) + (kb.f === "core" ? sm(t) : 0);
    wt.current = cw;
    for (let n = 0; n < N; n++) {
      const m = refs.current[n];
      if (!m) continue;
      const s = SH[n];
      const e = sm(Math.min(1, Math.max(0, t * 1.6 - s.dl * 0.6)));
      let p = lerp3(A.p[n], B.p[n], e);
      const sc = Math.sin(Math.PI * e) * amp;
      p = [p[0] + s.dir.x * sc, p[1] + s.dir.y * sc, p[2] + s.dir.z * sc];
      tq.copy(A.q[n]).slerp(B.q[n], e);
      if (sc) tq.multiply(sq.setFromAxisAngle(s.ax, Math.sin(Math.PI * e) * 2.4));
      if (vort > 0.001) {
        const a = time * 0.12 * vort;
        const c = Math.cos(a), si = Math.sin(a);
        p = [p[0] * c - p[2] * si, p[1], p[0] * si + p[2] * c];
      }
      if (cw > 0.001) {
        const a = time * 0.1 * cw;
        const c = Math.cos(a), si = Math.sin(a), dy = p[1] - CY;
        p = [p[0] * c - dy * si, CY + p[0] * si + dy * c, p[2]];
      }
      if (!st.reduce) p[1] += Math.sin(time * 0.9 + n) * 0.025;
      if (intro < 1) {
        const ie = sm(Math.min(1, Math.max(0, intro * 1.5 - s.dl * 0.5)));
        p = lerp3(BURST[n], p, ie);
        tq.slerp(s.qr, 1 - ie);
      }
      m.position.set(p[0], p[1], p[2]);
      m.quaternion.copy(tq);
    }
    const g = grp.current;
    if (g) {
      const gx = ka.gx + (kb.gx - ka.gx) * sm(t);
      const gy = ka.gy + (kb.gy - ka.gy) * sm(t);
      const k = 1 - Math.exp(-dt * 4);
      cur.current.gx += (gx - cur.current.gx) * k;
      cur.current.gy += (gy - cur.current.gy) * k;
      g.position.x = cur.current.gx;
      g.rotation.y = cur.current.gy + (st.reduce ? 0 : Math.sin(time * 0.25) * 0.3 * cw);
    }
  });
  return (
    <group ref={grp}>
      {SH.map((s, n) => <mesh key={n} ref={(r) => { refs.current[n] = r; }} geometry={s.geo} material={mats} castShadow />)}
      <Core th={th} wt={wt} />
    </group>
  );
}

function Rig() {
  const { camera, size } = useThree();
  const cur = useRef<{ cam: V3; look: V3 } | null>(null);
  const ms = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const t0 = useRef(-1);
  useEffect(() => {
    const mv = (e: PointerEvent) => { ms.current.tx = e.clientX / innerWidth - 0.5; ms.current.ty = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", mv);
    return () => removeEventListener("pointermove", mv);
  }, []);
  useFrame(({ clock }, dt) => {
    if (t0.current < 0) t0.current = clock.elapsedTime;
    const intro = (st.reduce ? 1 : Math.min(1, (clock.elapsedTime - t0.current) / 3));
    const bs = st.bs;
    const f = Math.max(0, Math.min(bs.length - 1, st.f));
    const i = Math.floor(f);
    const a = KEYS[bs[i]] ?? KEYS.hero;
    const b = KEYS[bs[Math.min(bs.length - 1, i + 1)]] ?? a;
    const t = sm(f - i);
    const tg = { cam: lerp3(a.cam, b.cam, t), look: lerp3(a.look, b.look, t) };
    const my = (a.my ?? 0) + ((b.my ?? 0) - (a.my ?? 0)) * t;
    const k = st.reduce ? 1 : 1 - Math.exp(-dt * 3.5);
    cur.current = cur.current ? { cam: lerp3(cur.current.cam, tg.cam, k), look: lerp3(cur.current.look, tg.look, k) } : tg;
    const c = cur.current;
    const m = ms.current;
    m.x += (m.tx - m.x) * Math.min(1, dt * 2);
    m.y += (m.ty - m.y) * Math.min(1, dt * 2);
    const mob = size.width < 900;
    const ie = 1 - Math.pow(1 - intro, 3);
    const ox = mob ? c.look[0] : 0;
    camera.position.set(c.cam[0] - ox + m.x * 0.8, c.cam[1] - m.y * 0.4 + (1 - ie) * 1.5, c.cam[2] * (mob ? 1.75 : 1) + (1 - ie) * 6);
    camera.lookAt(c.look[0] - ox, c.look[1] - (mob ? 1.5 - my : 0), c.look[2]);
  });
  return null;
}

const dVs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const dFs = `uniform sampler2D tDiffuse;uniform vec2 uRes;varying vec2 vUv;
float bay(vec2 p){int x=int(mod(p.x,4.)),y=int(mod(p.y,4.));int i=x+y*4;
float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (m[i]+.5)/16.;}
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));l=smoothstep(.03,.5,l);
vec2 px=floor(vUv*uRes);float on=step(bay(px),l);gl_FragColor=vec4(mix(vec3(0.),vec3(1.,.549,.18),on),1.);}`;

function Post({ dark }: { dark: boolean }) {
  const { gl, size, scene, camera } = useThree();
  const rt = useMemo(() => new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), []);
  const q = useMemo(() => {
    const m = new THREE.ShaderMaterial({ vertexShader: dVs, fragmentShader: dFs, uniforms: { tDiffuse: { value: rt.texture }, uRes: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false });
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
    return { s, m, c: new THREE.Camera() };
  }, [rt]);
  useFrame(() => {
    if (!dark) { gl.render(scene, camera); return; }
    const w = Math.max(1, Math.floor(size.width / 3)), h = Math.max(1, Math.floor(size.height / 3));
    if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    q.m.uniforms.uRes.value.set(w, h);
    gl.setRenderTarget(rt);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(q.s, q.c);
  }, 1);
  return null;
}

const triG = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0.32), new THREE.Vector2(-0.28, -0.16), new THREE.Vector2(0.28, -0.16)]));
const bigTri = (k: number) => new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, k), new THREE.Vector2(-k * 0.87, -k / 2), new THREE.Vector2(k * 0.87, -k / 2)]));
const BT = [bigTri(9), bigTri(6)];

function Marks({ th }: { th: Th }) {
  const ink = th === "dark" ? "#ff8c2e" : "#141414";
  return (
    <group position={[0, 0.004, 0]} rotation-x={-Math.PI / 2}>
      <mesh><ringGeometry args={[2.6, 2.63, 128]} /><meshBasicMaterial color={ink} transparent opacity={0.5} /></mesh>
      <mesh><ringGeometry args={[3.4, 3.41, 128]} /><meshBasicMaterial color={ink} transparent opacity={0.25} /></mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
        return <mesh key={i} geometry={triG} position={[Math.cos(a) * 3.05, Math.sin(a) * 3.05, 0]} rotation-z={a - Math.PI / 2}><meshBasicMaterial color={ink} /></mesh>;
      })}
    </group>
  );
}

function Backdrop({ th }: { th: Th }) {
  if (th === "dark") return null;
  return (
    <group>
      <mesh geometry={BT[0]} position={[-12, 7, -22]} rotation-z={0.3}><meshBasicMaterial color="#E7E7E7" fog={false} /></mesh>
      <mesh geometry={BT[1]} position={[13, 3, -20]} rotation-z={Math.PI + 0.2}><meshBasicMaterial color="#E8E8E8" fog={false} /></mesh>
    </group>
  );
}

function Floor({ th }: { th: Th }) {
  return <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[120, 120]} /><meshStandardMaterial color={th === "dark" ? "#020202" : "#E9E9E9"} roughness={0.85} metalness={0} /></mesh>;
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
    scene.fog = new THREE.Fog(BG[th], 22, 60);
    invalidate();
  }, [th, scene, invalidate]);
  return (
    <>
      <ambientLight intensity={th === "dark" ? 0.15 : 0.5} />
      <directionalLight position={[5, 10, 6]} intensity={th === "dark" ? 1.2 : 1.6} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 8, 2]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[-6, 3, 4]} rotation-y={Math.PI / 2.4} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={th === "dark" ? 3 : 1.5} color={th === "dark" ? "#ff8c2e" : "#ffffff"} position={[6, 3, -2]} rotation-y={-Math.PI / 2.2} scale={[2, 8, 1]} />
        <Lightformer form="ring" intensity={1.2} position={[0, 2, 9]} scale={3} />
      </Environment>
      <Backdrop th={th} />
      <Floor th={th} />
      <Marks th={th} />
      <ContactShadows position={[0, 0.01, 0]} scale={14} blur={2.6} far={6} opacity={th === "dark" ? 0.9 : 0.55} resolution={512} color="#000000" />
      <Shards th={th} />
      <Rig />
      <Post dark={th === "dark"} />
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
        dpr={[1, mob ? 1.5 : 1.75]}
        camera={{ fov: 28, near: 0.1, far: 120, position: [3.6, 1.1, 12.5] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1; document.documentElement.dataset.gl = "ready"; }}
      >
        <Scene th={th} mob={mob} />
      </Canvas>
    </div>
  );
}
