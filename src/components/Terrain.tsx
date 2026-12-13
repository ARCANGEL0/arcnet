"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { st } from "@/lib/st";

const LEN = 90;
const FRONT = 3;

const vert = `
uniform float uOff;
uniform float uSz;
varying float vA;
varying float vH;
float hgt(vec2 p){
  float h = sin(p.x*.31+p.y*.11)*1.1 + sin(p.y*.23-p.x*.17)*1.6 + sin(p.x*.8+p.y*.6)*.35 + sin(p.x*1.7-p.y*1.3)*.14;
  float ch = smoothstep(1.4, 8.5, abs(p.x + sin(p.y*.07)*3.));
  vH = ch;
  return (h + 1.9) * ch * 1.25 - .9;
}
void main(){
  vec3 p = position;
  float d = mod(p.z + uOff, ${LEN}.) - ${LEN}. + ${FRONT}.;
  p.z = d;
  p.y = hgt(vec2(p.x, d - uOff));
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(uSz * (.55 + .45 * vH) / -mv.z, uSz * .09);
  vA = smoothstep(${FRONT - LEN}., ${FRONT - LEN + 22}., d) * (1. - smoothstep(${FRONT - 9}., ${FRONT}., d));
}`;

const frag = `
uniform vec3 uCol;
uniform float uOp;
varying float vA;
varying float vH;
void main(){
  gl_FragColor = vec4(uCol, vA * mix(.18, 1., vH) * uOp);
}`;

export default function Terrain() {
  const mat = useRef<THREE.ShaderMaterial>(null!);
  const geo = useMemo(() => {
    const nx = 260, nz = 210, w = 64;
    const arr = new Float32Array(nx * nz * 3);
    let k = 0;
    for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
      arr[k++] = (x / (nx - 1) - 0.5) * w;
      arr[k++] = 0;
      arr[k++] = (z / nz) * LEN;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 200);
    return g;
  }, []);
  const uni = useMemo(() => ({
    uOff: { value: 0 },
    uSz: { value: 34 },
    uCol: { value: new THREE.Color("#6f757c") },
    uOp: { value: 0.85 },
  }), []);
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame((s) => {
    const u = mat.current.uniforms;
    const dark = st.theme === "dark";
    u.uOff.value = st.y * 0.012 + s.clock.elapsedTime * (st.reduce ? 0 : 0.9);
    tmp.set(dark ? "#ff8200" : "#6f757c");
    u.uCol.value.lerp(tmp, 0.08);
    u.uOp.value += ((dark ? 0.6 : 0.85) - u.uOp.value) * 0.08;
    u.uSz.value = (st.mob ? 26 : 34) * Math.min(2, s.gl.getPixelRatio());
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uni} transparent depthWrite={false} />
    </points>
  );
}
