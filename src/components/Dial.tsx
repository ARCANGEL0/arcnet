"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Swarm from "./Swarm";
import { POSE, SECTS, st } from "@/lib/st";

const TAU = Math.PI * 2, SEG = SECTS.length, SA = TAU / SEG, GAP = 0.05;
const R1 = 2.75, R2 = 3.4, LR = (R1 + R2) / 2;
const SIDES = { l: -1, r: 1, c: 0 };

const arc = (r: number, a0: number, a1: number, n = 96) => {
  const o: number[] = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; o.push(Math.cos(a) * r, Math.sin(a) * r, 0); }
  return o;
};

const geo = (p: number[]) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  return g;
};

const ticks = (r: number, n: number, a: number, b: number, every: number) => {
  const o: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * TAU, l = i % every ? a : b, c = Math.cos(t), s = Math.sin(t);
    o.push(c * r, s * r, 0, c * (r + l), s * (r + l), 0);
  }
  return o;
};

const dashes = (r: number, n: number, fill: number) => {
  const o: number[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU, a1 = a0 + (fill * TAU) / n;
    const p = arc(r, a0, a1, 3);
    for (let k = 0; k < 3; k++) o.push(...p.slice(k * 3, k * 3 + 6));
  }
  return o;
};

const cssVar = (k: string) => getComputedStyle(document.documentElement).getPropertyValue(k).trim() || "monospace";

function paint(c: HTMLCanvasElement, txt: string, dark: boolean) {
  const x = c.getContext("2d")!;
  x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = "#fff";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.font = dark ? `400 40px ${cssVar("--f-silk")}` : `300 54px ${cssVar("--f-disp")}`;
  x.fillText(txt, c.width / 2, c.height / 2 + 2);
}

export default function Dial() {
  const { camera, size } = useThree();
  const anchor = useRef<THREE.Group>(null!);
  const plate = useRef<THREE.Group>(null!);
  const spin = useRef<THREE.Group>(null!);
  const scale = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Group>(null!);
  const orbit = useRef<THREE.Points>(null!);
  const v = useMemo(() => new THREE.Vector3(), []);
  const mem = useRef({ theme: "", act: -1, sect: "", vel: 0, rot: -Math.PI / 2 - 0.5 * SA });

  const kit = useMemo(() => {
    const line = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
    const faint = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
    const acc = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const accLine = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
    const segs = SECTS.map((_, i) => {
      const a0 = i * SA + GAP / 2, a1 = (i + 1) * SA - GAP / 2;
      const fillMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
      const fill = new THREE.Mesh(new THREE.RingGeometry(R1, R2, 32, 1, a0, a1 - a0), fillMat);
      const edge = new THREE.LineLoop(geo([...arc(R2, a0, a1, 32), ...arc(R1, a1, a0, 32)]), line);
      const can = document.createElement("canvas");
      can.width = 128; can.height = 64;
      const tex = new THREE.CanvasTexture(can);
      tex.anisotropy = 4;
      const labMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), labMat);
      const c = (i + 0.5) * SA;
      lab.position.set(Math.cos(c) * LR, Math.sin(c) * LR, 0.01);
      lab.rotation.z = c + Math.PI / 2;
      const hatch: number[] = [];
      for (let k = 1; k < 9; k++) {
        const a = a0 + ((a1 - a0) * k) / 9;
        hatch.push(Math.cos(a) * (R2 - 0.06), Math.sin(a) * (R2 - 0.06), 0, Math.cos(a + 0.05) * (R2 - 0.2), Math.sin(a + 0.05) * (R2 - 0.2), 0);
      }
      const hat = new THREE.LineSegments(geo(hatch), faint);
      return { fill, fillMat, edge, can, tex, lab, labMat, hat, txt: String(i + 1).padStart(2, "0") };
    });
    const tick = new THREE.LineSegments(geo(ticks(3.72, 120, 0.07, 0.2, 5)), line);
    const tickC = new THREE.Line(geo(arc(3.72, 0, TAU, 160)), faint);
    const outer = new THREE.Line(geo(arc(4.4, -Math.PI / 2 + 0.55, Math.PI * 1.5 - 0.55, 160)), faint);
    const caps = new THREE.LineSegments(geo([...[-Math.PI / 2 + 0.55, Math.PI * 1.5 - 0.55].flatMap((a) => [Math.cos(a) * 4.25, Math.sin(a) * 4.25, 0, Math.cos(a) * 4.55, Math.sin(a) * 4.55, 0])]), line);
    const core = new THREE.Line(geo(arc(2.2, 0, TAU, 128)), line);
    const dash = new THREE.LineSegments(geo(dashes(2.42, 64, 0.45)), faint);
    const cross = new THREE.LineSegments(geo([-0.25, 0, 0, 0.25, 0, 0, 0, -0.25, 0, 0, 0.25, 0]), faint);
    const bracket = new THREE.Line(geo(arc(R2 + 0.12, -Math.PI / 2 - SA / 2 + GAP / 2, -Math.PI / 2 + SA / 2 - GAP / 2, 32)), accLine);
    const tri = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.16, -R2 - 0.5, 0), new THREE.Vector3(0.16, -R2 - 0.5, 0), new THREE.Vector3(0, -R2 - 0.24, 0)]), acc);
    const op: number[] = [];
    let s = 9;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) { const a = r() * TAU, d = 3.95 + r() * 0.9; op.push(Math.cos(a) * d, Math.sin(a) * d, (r() - 0.5) * 0.3); }
    const dots = new THREE.PointsMaterial({ size: 0.045, transparent: true, depthWrite: false });
    return { line, faint, acc, accLine, segs, tick, tickC, outer, caps, core, dash, cross, bracket, tri, orbitGeo: geo(op), dots };
  }, []);

  useEffect(() => {
    const redo = () => { mem.current.theme = ""; mem.current.act = -1; };
    document.fonts?.ready.then(redo);
  }, []);

  useFrame((s, d) => {
    const dt = Math.min(0.05, d), t = s.clock.elapsedTime, m = mem.current;
    const dark = st.theme === "dark";
    const act = Math.max(0, Math.min(SEG - 1, Math.floor(st.dial)));

    if (m.theme !== st.theme) {
      m.theme = st.theme;
      m.act = -1;
      const ink = new THREE.Color(dark ? "#ff8c2e" : "#2a2d31");
      kit.line.color.copy(ink); kit.line.opacity = dark ? 0.85 : 0.55;
      kit.faint.color.copy(ink); kit.faint.opacity = dark ? 0.45 : 0.3;
      kit.dots.color.copy(ink); kit.dots.opacity = dark ? 0.8 : 0.45;
      const a = new THREE.Color(dark ? "#ff8c2e" : "#f2b01e");
      kit.acc.color.copy(a); kit.accLine.color.copy(a);
      kit.segs.forEach((g) => { paint(g.can, g.txt, dark); g.tex.needsUpdate = true; });
    }
    if (m.act !== act) {
      m.act = act;
      kit.segs.forEach((g, i) => {
        const on = i === act;
        g.fillMat.color.set(on ? (dark ? "#ff8c2e" : "#f2b01e") : dark ? "#000000" : "#ffffff");
        g.fillMat.opacity = on ? 1 : dark ? 0.8 : 0.6;
        g.labMat.color.set(on ? (dark ? "#000000" : "#1e2023") : dark ? "#ff8c2e" : "#2a2d31");
        g.labMat.opacity = on ? 1 : 0.8;
        g.hat.visible = !on;
      });
    }
    if (m.sect !== st.sect) {
      if (m.sect && !st.reduce) m.vel += 2.4;
      m.sect = st.sect;
    }

    const e = st.reduce ? 1 : 1 - Math.exp(-dt * 2.4);
    const P = POSE[st.sect] ?? POSE.home;
    const asp = size.width / size.height;
    if (st.mob) v.set(0, 2.95, -14);
    else v.set(SIDES[st.side] * Math.min(4.3, 2.35 * asp) * (-P.z / 11), -0.15, P.z);
    v.applyQuaternion(camera.quaternion).add(camera.position);
    const a = anchor.current;
    a.position.lerp(v, e);
    a.quaternion.slerp(camera.quaternion, e);
    const sc = st.mob ? 0.56 * P.s : P.s;
    a.scale.setScalar(a.scale.x + (sc - a.scale.x) * e);

    const p = plate.current;
    p.rotation.x += (P.tx - p.rotation.x) * e;
    p.rotation.z += (P.tz - p.rotation.z) * e;

    const want = -Math.PI / 2 - st.dial * SA;
    m.rot += (want - m.rot) * (st.reduce ? 1 : 1 - Math.exp(-dt * 3));
    spin.current.rotation.z = m.rot;
    m.vel *= Math.exp(-dt * 1.8);
    const drift = st.reduce ? 0 : dt * 0.04;
    scale.current.rotation.z += -drift - m.vel * dt;
    inner.current.rotation.z += drift * 2 + m.vel * dt * 0.6;
    orbit.current.rotation.z += drift * 1.5 + m.vel * dt * 0.3;
  });

  return (
    <group ref={anchor}>
      <group ref={plate}>
        <group ref={spin}>
          {kit.segs.map((g, i) => (
            <group key={i}>
              <primitive object={g.fill} />
              <primitive object={g.edge} />
              <primitive object={g.hat} />
              <primitive object={g.lab} />
            </group>
          ))}
        </group>
        <group ref={scale}>
          <primitive object={kit.tick} />
          <primitive object={kit.tickC} />
        </group>
        <group ref={inner}>
          <primitive object={kit.core} />
          <primitive object={kit.dash} />
        </group>
        <primitive object={kit.outer} />
        <primitive object={kit.caps} />
        <primitive object={kit.cross} />
        <primitive object={kit.bracket} />
        <primitive object={kit.tri} />
        <points ref={orbit} geometry={kit.orbitGeo} material={kit.dots} />
      </group>
      <Swarm />
    </group>
  );
}
