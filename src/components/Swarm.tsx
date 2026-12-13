"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ICONS } from "@/lib/px";
import { st } from "@/lib/st";

const N = 5200;
const CELL = 0.24;

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function iconPts(name: string) {
  const g = ICONS[name];
  const cells: [number, number][] = [];
  g.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === "#") cells.push([x, y]); });
  const r = rng(name.length * 977 + 13);
  const out = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const [cx, cy] = cells[i % cells.length];
    out[i * 3] = (cx - 5.5 + r() * 0.92) * CELL;
    out[i * 3 + 1] = (5.5 - cy + r() * 0.92) * CELL;
    out[i * 3 + 2] = (r() - 0.5) * CELL * 2.6;
  }
  return out;
}

function dust() {
  const r = rng(42);
  const out = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1), rad = 1.6 + r() * 1.1;
    out[i * 3] = Math.sin(b) * Math.cos(a) * rad;
    out[i * 3 + 1] = Math.cos(b) * rad * 0.55;
    out[i * 3 + 2] = Math.sin(b) * Math.sin(a) * rad;
  }
  return out;
}

const SIDES = { l: -1, r: 1, c: 0 };

export default function Swarm() {
  const pts = useRef<THREE.Points>(null!);
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  const grp = useRef<THREE.Group>(null!);
  const shapes = useMemo(() => {
    const m: Record<string, Float32Array> = { dust: dust() };
    Object.keys(ICONS).forEach((k) => { m[k] = iconPts(k); });
    return m;
  }, []);
  const { geo, spd, vel, tone } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = shapes.dust.slice();
    for (let i = 0; i < pos.length; i++) pos[i] *= 3;
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const r = rng(7);
    const spd = new Float32Array(N).map(() => 0.5 + r() * 0.9);
    const tone = new Uint8Array(N).map(() => (r() < 0.16 ? 1 : 0));
    return { geo: g, spd, vel: new Float32Array(N * 3), tone };
  }, [shapes]);
  const last = useRef("");
  const lastTheme = useRef("");
  const ptr = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const f = (e: PointerEvent) => { ptr.current.x = e.clientX / innerWidth - 0.5; ptr.current.y = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", f, { passive: true });
    return () => removeEventListener("pointermove", f);
  }, []);

  useFrame((s, d) => {
    const dt = Math.min(0.05, d), t = s.clock.elapsedTime;
    const pos = geo.attributes.position.array as Float32Array;
    const tgt = shapes[st.shape] ?? shapes.dust;

    if (last.current !== st.shape) {
      if (last.current && !st.reduce) {
        for (let i = 0; i < N * 3; i++) vel[i] += (Math.random() - 0.5) * 0.22;
      }
      last.current = st.shape;
    }
    if (lastTheme.current !== st.theme) {
      lastTheme.current = st.theme;
      const dark = st.theme === "dark";
      const a = new THREE.Color(dark ? "#ff8200" : "#16181b"), b = new THREE.Color(dark ? "#ffe3c2" : "#ff5a1f");
      const col = geo.attributes.color.array as Float32Array;
      for (let i = 0; i < N; i++) { const c = tone[i] ? b : a; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      geo.attributes.color.needsUpdate = true;
    }

    const k = st.reduce ? 1 : 1 - Math.exp(-dt * 3.2);
    const wob = st.reduce ? 0 : 0.012;
    for (let i = 0; i < N; i++) {
      const j = i * 3, kk = Math.min(1, k * spd[i]);
      for (let a = 0; a < 3; a++) {
        vel[j + a] *= 0.9;
        pos[j + a] += (tgt[j + a] - pos[j + a]) * kk + vel[j + a];
      }
      pos[j + 1] += Math.sin(t * 1.7 + i) * wob * dt * 10;
    }
    geo.attributes.position.needsUpdate = true;

    const g = grp.current, p = ptr.current;
    const asp = size.width / size.height;
    if (st.mob) v.set(0, 2.1, -10);
    else v.set(SIDES[st.side] * Math.min(4.6, 2.55 * asp), -0.2, -10);
    v.applyQuaternion(camera.quaternion).add(camera.position);
    const sc = st.mob ? 0.62 : st.shape === "dust" ? 1 : 1.05;
    const e = 1 - Math.exp(-dt * 2.6);
    g.position.lerp(v, e);
    g.position.y += Math.sin(t * 0.8) * 0.003;
    g.scale.setScalar(g.scale.x + (sc - g.scale.x) * e);
    const ry = st.shape === "dust" ? t * 0.12 : Math.sin(t * 0.45) * 0.35 + p.x * 0.6;
    g.rotation.y += (ry - g.rotation.y) * (st.shape === "dust" ? 1 : e);
    g.rotation.x += (p.y * 0.25 - g.rotation.x) * e;
  });

  return (
    <group ref={grp} position={[4, 2, 0]}>
      <points ref={pts} geometry={geo} frustumCulled={false}>
        <pointsMaterial size={0.058} sizeAttenuation vertexColors transparent opacity={0.95} depthWrite={false} />
      </points>
    </group>
  );
}
