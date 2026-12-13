"use client";
import { useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Terrain from "./Terrain";
import Swarm from "./Swarm";
import { CAMS, st } from "@/lib/st";

function Rig() {
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(0, 0, -12), []);
  const want = useMemo(() => new THREE.Vector3(), []);
  const wantLook = useMemo(() => new THREE.Vector3(), []);
  const ptr = useMemo(() => ({ x: 0, y: 0 }), []);

  useEffect(() => {
    st.mob = size.width <= 900;
    const c = camera as THREE.PerspectiveCamera;
    c.fov = size.width / size.height < 0.8 ? 58 : 40;
    c.updateProjectionMatrix();
  }, [camera, size]);

  useEffect(() => {
    const f = (e: PointerEvent) => { ptr.x = e.clientX / innerWidth - 0.5; ptr.y = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", f, { passive: true });
    return () => removeEventListener("pointermove", f);
  }, [ptr]);

  useFrame((s, d) => {
    const c = CAMS[st.cam] ?? CAMS.hero, t = s.clock.elapsedTime, m = st.reduce ? 0 : 1;
    want.set(c.pos[0] + ptr.x * 0.8 * m, c.pos[1] - ptr.y * 0.4 * m + Math.sin(t * 0.3) * 0.15 * m, c.pos[2]);
    wantLook.set(...c.look);
    const e = st.reduce ? 1 : 1 - Math.exp(-Math.min(0.05, d) * 1.6);
    camera.position.lerp(want, e);
    look.lerp(wantLook, e);
    camera.lookAt(look);
  });
  return null;
}

export default function World() {
  return (
    <div className="gl" aria-hidden="true">
      <Canvas dpr={[1, 1.75]} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.1, far: 200, position: [0, 9, 16] }}>
        <Rig />
        <Terrain />
        <Swarm />
      </Canvas>
    </div>
  );
}
