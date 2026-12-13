"use client";
import { useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Core from "./Core";
import { st } from "@/lib/st";

const PX = 3;

const vs = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const fs = `
uniform sampler2D tex;
uniform vec2 res;
uniform vec3 ink;
varying vec2 vUv;
float bayer(vec2 p){
  int x = int(mod(p.x, 4.)), y = int(mod(p.y, 4.));
  int i = x + y * 4;
  float m[16];
  m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
  for (int k = 0; k < 16; k++) if (k == i) return (m[k] + .5) / 16.;
  return .5;
}
void main(){
  vec4 c = texture2D(tex, vUv);
  if (c.a < .02) discard;
  float l = dot(c.rgb, vec3(.299, .587, .114)) * 1.2;
  float on = step(bayer(floor(vUv * res)), l);
  if (on < .5) discard;
  gl_FragColor = vec4(ink, 1.);
}`;

function Post() {
  const { gl, scene, camera, size } = useThree();
  const kit = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(2, 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const mat = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, transparent: true, depthTest: false, uniforms: { tex: { value: rt.texture }, res: { value: new THREE.Vector2(2, 2) }, ink: { value: new THREE.Color("#ff8c2e") } } });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    quad.frustumCulled = false;
    const sc = new THREE.Scene();
    sc.add(quad);
    return { rt, mat, sc, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }, []);

  useEffect(() => {
    const w = Math.max(2, Math.floor(size.width / PX)), h = Math.max(2, Math.floor(size.height / PX));
    kit.rt.setSize(w, h);
    kit.mat.uniforms.res.value.set(w, h);
  }, [size, kit]);

  useEffect(() => () => kit.rt.dispose(), [kit]);

  useFrame(() => {
    if (st.theme === "dark") {
      gl.setRenderTarget(kit.rt);
      gl.setClearColor(0x000000, 0);
      gl.clear();
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      gl.clear();
      gl.render(kit.sc, kit.cam);
    } else {
      gl.setRenderTarget(null);
      gl.render(scene, camera);
    }
  }, 1);
  return null;
}

function Rig() {
  const { camera, size } = useThree();
  const ptr = useMemo(() => ({ x: 0, y: 0, sx: 0, sy: 0 }), []);
  useEffect(() => {
    st.mob = size.width <= 900;
    const c = camera as THREE.PerspectiveCamera;
    c.fov = size.width / size.height < 0.8 ? 50 : 35;
    c.updateProjectionMatrix();
  }, [camera, size]);
  useEffect(() => {
    const f = (e: PointerEvent) => { ptr.x = e.clientX / innerWidth - 0.5; ptr.y = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", f, { passive: true });
    return () => removeEventListener("pointermove", f);
  }, [ptr]);
  useFrame((_, d) => {
    const m = st.reduce ? 0 : 1, k = Math.min(1, d * 2);
    ptr.sx += (ptr.x - ptr.sx) * k;
    ptr.sy += (ptr.y - ptr.sy) * k;
    camera.position.set(ptr.sx * 0.8 * m, -ptr.sy * 0.5 * m, 12);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function World() {
  return (
    <div className="gl" aria-hidden="true">
      <Canvas dpr={[1, 1.75]} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} camera={{ fov: 35, near: 0.1, far: 100, position: [0, 0, 12] }}>
        <hemisphereLight args={["#ffffff", "#9aa0a8", 1.4]} />
        <directionalLight position={[4, 6, 5]} intensity={1.8} />
        <directionalLight position={[-6, -2, -4]} intensity={0.6} color="#ffe2b0" />
        <Rig />
        <Core />
        <Post />
      </Canvas>
    </div>
  );
}
