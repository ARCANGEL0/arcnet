"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { st, sub } from "@/lib/st";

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
  float l = dot(c.rgb, vec3(.299, .587, .114)) * c.a * 1.15;
  if (step(bayer(floor(vUv * res)), l) < .5) discard;
  gl_FragColor = vec4(ink, 1.);
}`;

const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

const COL = {
  light: { shard: "#0e0f11", line: "#8d9095", grid: "#b9bbbf", fog: "#efefed" },
  dark: { shard: "#ffffff", line: "#c8c8c8", grid: "#8a8a8a", fog: "#000000" },
};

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

  useEffect(() => () => { kit.rt.dispose(); kit.mat.dispose(); }, [kit]);

  useFrame(() => {
    const fog = scene.fog as THREE.Fog | null;
    fog?.color.set(COL[st.theme].fog);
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

function Shards({ n }: { n: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.7, -0.22); s.lineTo(0.35, -0.22); s.lineTo(0.7, 0.22); s.lineTo(-0.35, 0.22); s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: COL.light.shard, side: THREE.DoubleSide }), []);
  const data = useMemo(() => Array.from({ length: n }, () => {
    const left = rnd() < 0.3;
    return {
      x: left ? -(10.5 + rnd() * 3) : 1.6 + rnd() * 7.5, y: (rnd() - 0.5) * 7, z: 4 - rnd() * 50,
      rz: rnd() * Math.PI, rx: (rnd() - 0.5) * 0.9, ry: (rnd() - 0.5) * 0.9,
      s: 0.16 + rnd() * 0.34, sp: (rnd() - 0.5) * 0.25,
    };
  }), [n]);
  const o = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    mat.color.set(COL[st.theme].shard);
    const t = st.reduce ? 0 : clock.elapsedTime;
    data.forEach((d, i) => {
      o.position.set(d.x, d.y, d.z);
      o.rotation.set(d.rx + Math.sin(t * 0.3 + i) * 0.08, d.ry, d.rz + t * d.sp);
      o.scale.setScalar(d.s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} />;
}

function Lines() {
  const kit = useMemo(() => {
    const dash = new THREE.LineDashedMaterial({ color: COL.light.line, dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.7 });
    const solid = new THREE.LineBasicMaterial({ color: COL.light.line, transparent: true, opacity: 0.55 });
    const g = new THREE.Group();
    const circ = (r: number, seg = 160) => {
      const pts = Array.from({ length: seg + 1 }, (_, i) => { const a = (i / seg) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0); });
      return new THREE.BufferGeometry().setFromPoints(pts);
    };
    [[4.2, 0.4, -4, 4.4], [-5, -1, -14, 6.5], [5.5, 1.5, -24, 5.5], [-3.5, 0.6, -34, 7.5], [2.5, -0.5, -44, 5]].forEach(([x, y, z, r]) => {
      const l = new THREE.Line(circ(r), dash);
      l.computeLineDistances();
      l.position.set(x, y, z);
      g.add(l);
      const l2 = new THREE.Line(circ(r * 0.55), solid);
      l2.position.set(x, y, z);
      g.add(l2);
    });
    const seg: number[] = [];
    for (let i = 0; i < 6; i++) {
      const z = -i * 9 - 2, y = (rnd() - 0.5) * 6;
      seg.push(-14, y - 5, z, 14, y + 5, z);
    }
    for (let i = 0; i < 70; i++) {
      const x = (rnd() - 0.5) * 18, y = (rnd() - 0.5) * 10, z = 4 - rnd() * 50, k = 0.12;
      seg.push(x - k, y, z, x + k, y, z, x, y - k, z, x, y + k, z);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
    g.add(new THREE.LineSegments(sg, solid));
    const grid = new THREE.GridHelper(120, 60, COL.light.grid, COL.light.grid);
    const gm = grid.material as THREE.LineBasicMaterial;
    gm.transparent = true;
    gm.opacity = 0.45;
    grid.position.set(0, -6, -20);
    g.add(grid);
    return { g, dash, solid, gm };
  }, []);

  useEffect(() => () => {
    kit.g.traverse((c) => { const l = c as THREE.Line; if (l.geometry) l.geometry.dispose(); });
    kit.dash.dispose(); kit.solid.dispose(); kit.gm.dispose();
  }, [kit]);

  useFrame(() => {
    const c = COL[st.theme];
    kit.dash.color.set(c.line);
    kit.solid.color.set(c.line);
    kit.gm.color.set(c.grid);
  });

  return <primitive object={kit.g} />;
}

function Rig() {
  const { camera, size } = useThree();
  const ptr = useMemo(() => ({ x: 0, y: 0, sx: 0, sy: 0, p: 0 }), []);
  useEffect(() => {
    st.mob = size.width <= 900;
    const c = camera as THREE.PerspectiveCamera;
    c.fov = size.width / size.height < 0.8 ? 62 : 48;
    c.updateProjectionMatrix();
  }, [camera, size]);
  useEffect(() => {
    const f = (e: PointerEvent) => { ptr.x = e.clientX / innerWidth - 0.5; ptr.y = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", f, { passive: true });
    return () => removeEventListener("pointermove", f);
  }, [ptr]);
  useFrame((_, d) => {
    if (st.reduce) {
      camera.position.set(0, 0, 12);
      camera.lookAt(0, 0, 0);
      return;
    }
    const k = Math.min(1, d * 3);
    ptr.sx += (ptr.x - ptr.sx) * k;
    ptr.sy += (ptr.y - ptr.sy) * k;
    ptr.p += (st.prog - ptr.p) * Math.min(1, d * 4);
    const p = ptr.p;
    const z = 12 - p * 46;
    const x = Math.sin(p * Math.PI * 2) * 1.4 + ptr.sx * 0.6;
    const y = -p * 1.2 - ptr.sy * 0.4;
    camera.position.set(x, y, z);
    camera.lookAt(x * 0.4, y - 0.3, z - 12);
    camera.rotation.z += Math.sin(p * Math.PI * 3) * 0.05;
  });
  return null;
}

function Wake() {
  const { invalidate } = useThree();
  useEffect(() => sub(() => invalidate()), [invalidate]);
  return null;
}

export default function World() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const n = innerWidth <= 900 ? 22 : 40;
  return (
    <div className="gl" aria-hidden="true">
      <Canvas frameloop={reduce ? "demand" : "always"} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} camera={{ fov: 48, near: 0.1, far: 80, position: [0, 0, 12] }} onCreated={() => { document.documentElement.dataset.gl = "ready"; }}>
        <fog attach="fog" args={["#efefed", 18, 46]} />
        <Rig />
        <Shards n={n} />
        <Lines />
        <Wake />
        <Post />
      </Canvas>
    </div>
  );
}
