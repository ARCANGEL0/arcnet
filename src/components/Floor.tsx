"use client";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { st } from "@/lib/st";

const W = 96, D = 80, GAP = 0.9;

const vs = `
uniform float uT, uOff, uSz;
varying float vA;
void main(){
  vec3 p = position;
  p.z += mod(uOff, ${GAP.toFixed(2)});
  float d = length(p.xz - vec2(0., -16.));
  float w = sin(d * .42 - uT * 1.3);
  p.y += w * .22 * smoothstep(48., 6., d);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  float z = -mv.z;
  gl_PointSize = clamp(uSz / z, 1., 3.2);
  vA = smoothstep(62., 18., z) * smoothstep(1.5, 7., z) * (.45 + .55 * smoothstep(.55, 1., w));
}`;

const fs = `
uniform vec3 uC;
uniform float uO;
varying float vA;
void main(){
  if (vA < .01) discard;
  gl_FragColor = vec4(uC, vA * uO);
}`;

export default function Floor() {
  const { g, m } = useMemo(() => {
    const p = new Float32Array(W * D * 3);
    let k = 0;
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      p[k++] = (x - W / 2) * GAP;
      p[k++] = -3.2;
      p[k++] = 6 - z * GAP;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: vs,
      fragmentShader: fs,
      transparent: true,
      depthWrite: false,
      uniforms: { uT: { value: 0 }, uOff: { value: 0 }, uSz: { value: 34 }, uC: { value: new THREE.Color() }, uO: { value: 1 } },
    });
    return { g, m };
  }, []);

  useFrame((s, d) => {
    const u = m.uniforms;
    if (!st.reduce) u.uT.value += Math.min(0.05, d);
    u.uOff.value = st.y * 0.006;
    u.uSz.value = 34 * Math.min(2, s.gl.getPixelRatio());
    const dark = st.theme === "dark";
    u.uC.value.lerp(new THREE.Color(dark ? "#ff8c2e" : "#55595f"), 0.1);
    u.uO.value += ((dark ? 0.55 : 0.7) - u.uO.value) * 0.1;
  });

  return <points geometry={g} material={m} frustumCulled={false} />;
}
