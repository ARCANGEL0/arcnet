"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { rig, st } from "@/lib/st";

const TAU = Math.PI * 2;

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const COL = {
  light: { shell: "#f3f3f1", ink: "#1e2023", core: "#f2b01e", lineOp: 0.55, ringOp: 0.45 },
  dark: { shell: "#9a9a9a", ink: "#ffffff", core: "#ffffff", lineOp: 0.9, ringOp: 0.8 },
};

export default function Core() {
  const grp = useRef<THREE.Group>(null!);
  const tilt = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Group>(null!);
  const orbit = useRef<THREE.Group>(null!);
  const rings = useRef<THREE.Mesh[]>([]);
  const mem = useRef({ theme: "", ex: -1, t: 0 });

  const kit = useMemo(() => {
    const src = new THREE.IcosahedronGeometry(1.45, 1).toNonIndexed();
    const base = (src.attributes.position.array as Float32Array).slice();
    const F = base.length / 9;
    const nrm = new Float32Array(F * 3), amt = new Float32Array(F);
    const r = rng(11);
    for (let f = 0; f < F; f++) {
      const o = f * 9;
      const cx = (base[o] + base[o + 3] + base[o + 6]) / 3, cy = (base[o + 1] + base[o + 4] + base[o + 7]) / 3, cz = (base[o + 2] + base[o + 5] + base[o + 8]) / 3;
      const l = Math.hypot(cx, cy, cz);
      nrm[f * 3] = cx / l; nrm[f * 3 + 1] = cy / l; nrm[f * 3 + 2] = cz / l;
      amt[f] = 0.5 + r() * 0.9;
    }
    const shellGeo = new THREE.BufferGeometry();
    shellGeo.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3));
    shellGeo.computeVertexNormals();
    const edgeBase = new Float32Array(F * 18);
    for (let f = 0; f < F; f++) {
      const o = f * 9, e = f * 18;
      const v = [0, 3, 3, 6, 6, 0];
      for (let k = 0; k < 6; k++) { edgeBase[e + k * 3] = base[o + v[k]]; edgeBase[e + k * 3 + 1] = base[o + v[k] + 1]; edgeBase[e + k * 3 + 2] = base[o + v[k] + 2]; }
    }
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute("position", new THREE.BufferAttribute(edgeBase.slice(), 3));

    const shellMat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.42, metalness: 0.08, transparent: true, opacity: 0.96 });
    const lineMat = new THREE.LineBasicMaterial({ transparent: true });
    const ringMat = new THREE.MeshBasicMaterial({ transparent: true });
    const coreMat = new THREE.MeshBasicMaterial({});
    const dotMat = new THREE.MeshBasicMaterial({});

    const innerGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.95, 0));
    const tickPts: number[] = [];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU, l = i % 10 ? 0.08 : 0.24;
      tickPts.push(Math.cos(a) * 3.35, Math.sin(a) * 3.35, 0, Math.cos(a) * (3.35 + l), Math.sin(a) * (3.35 + l), 0);
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute("position", new THREE.Float32BufferAttribute(tickPts, 3));

    const dots = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), dotMat, 42);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * TAU, rad = 2.95 + (i % 3) * 0.12;
      m4.makeTranslation(Math.cos(a) * rad, (r() - 0.5) * 0.12, Math.sin(a) * rad);
      dots.setMatrixAt(i, m4);
    }
    return { base, F, nrm, amt, shellGeo, edgeGeo, edgeBase, shellMat, lineMat, ringMat, coreMat, dotMat, innerGeo, tickGeo, dots };
  }, []);

  useEffect(() => () => { kit.shellGeo.dispose(); kit.edgeGeo.dispose(); }, [kit]);

  useFrame((s, d) => {
    const dt = Math.min(0.05, d), t = s.clock.elapsedTime, m = mem.current;
    if (m.theme !== st.theme) {
      m.theme = st.theme;
      const c = COL[st.theme];
      kit.shellMat.color.set(c.shell);
      kit.lineMat.color.set(c.ink); kit.lineMat.opacity = c.lineOp;
      kit.ringMat.color.set(c.ink); kit.ringMat.opacity = c.ringOp;
      kit.coreMat.color.set(c.core);
      kit.dotMat.color.set(c.ink);
    }

    const ex = rig.ex + (st.reduce ? 0 : Math.sin(t * 0.8) * 0.03);
    if (Math.abs(ex - m.ex) > 0.0005) {
      m.ex = ex;
      const p = kit.shellGeo.attributes.position.array as Float32Array;
      const q = kit.edgeGeo.attributes.position.array as Float32Array;
      for (let f = 0; f < kit.F; f++) {
        const k = ex * kit.amt[f], nx = kit.nrm[f * 3] * k, ny = kit.nrm[f * 3 + 1] * k, nz = kit.nrm[f * 3 + 2] * k;
        for (let v = 0; v < 3; v++) { const o = f * 9 + v * 3; p[o] = kit.base[o] + nx; p[o + 1] = kit.base[o + 1] + ny; p[o + 2] = kit.base[o + 2] + nz; }
        for (let v = 0; v < 6; v++) { const o = f * 18 + v * 3; q[o] = kit.edgeBase[o] + nx; q[o + 1] = kit.edgeBase[o + 1] + ny; q[o + 2] = kit.edgeBase[o + 2] + nz; }
      }
      kit.shellGeo.attributes.position.needsUpdate = true;
      kit.edgeGeo.attributes.position.needsUpdate = true;
    }

    const g = grp.current, sp = st.reduce ? 0 : 1;
    const mob = st.mob;
    const tx = mob ? 0 : rig.x, ty = mob ? 1.7 : rig.y, sc = mob ? rig.s * 0.62 : rig.s;
    const e = 1 - Math.exp(-dt * 4);
    g.position.x += (tx - g.position.x) * e;
    g.position.y += (ty + Math.sin(t * 0.6) * 0.08 * sp - g.position.y) * e;
    g.position.z += (rig.z - g.position.z) * e;
    g.scale.setScalar(g.scale.x + (sc - g.scale.x) * e);
    m.t += dt * rig.spin * sp;
    tilt.current.rotation.x = rig.rx;
    tilt.current.rotation.y = rig.ry + m.t * 0.25;
    inner.current.rotation.set(-m.t * 0.6, m.t * 0.9, 0);
    orbit.current.rotation.y = -m.t * 0.35;
    rings.current.forEach((ring, i) => {
      const bx = [1.2, -0.5, 0.3][i], by = [0.3, 0.9, -1.1][i];
      ring.rotation.x = bx * (1 - rig.ring) + Math.PI / 2 * rig.ring + m.t * 0.2 * (i + 1) * (1 - rig.ring);
      ring.rotation.y = by * (1 - rig.ring);
    });
  });

  return (
    <group ref={grp} position={[2.7, 0, 0]}>
      <group ref={tilt}>
        <mesh geometry={kit.shellGeo} material={kit.shellMat} frustumCulled={false} />
        <lineSegments geometry={kit.edgeGeo} material={kit.lineMat} frustumCulled={false} />
        <group ref={inner}>
          <lineSegments geometry={kit.innerGeo} material={kit.lineMat} />
          <mesh material={kit.coreMat}><sphereGeometry args={[0.32, 24, 12]} /></mesh>
        </group>
      </group>
      {[2.25, 2.6, 2.95].map((rad, i) => (
        <mesh key={rad} ref={(el) => { if (el) rings.current[i] = el; }} material={kit.ringMat}>
          <torusGeometry args={[rad, i === 1 ? 0.012 : 0.006, 6, 200]} />
        </mesh>
      ))}
      <group ref={orbit} rotation-x={0.35}>
        <primitive object={kit.dots} />
        <lineSegments geometry={kit.tickGeo} material={kit.lineMat} rotation-x={Math.PI / 2} />
      </group>
    </group>
  );
}
