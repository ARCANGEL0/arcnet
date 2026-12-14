"use client";
import { useEffect, useRef, useState } from "react";
import { SERVICES } from "@/lib/data";
import { st } from "@/lib/st";
import { useT } from "@/lib/lang";

const TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hx = (n: number) => "0x" + n.toString(16).padStart(2, "0").toUpperCase();

export default function Helix() {
  const t = useT();
  const cv = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(0);
  const [it, setIt] = useState(0);
  const nm = useRef<string[][]>([]);
  nm.current = t.svc.map((g) => g.it.map((q) => q.t));
  const S = useRef({ on: 0, it: 0, q: 0, hov: -1 });

  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const x = c.getContext("2d")!;
    let raf = 0;
    const t0 = performance.now();
    const pick = (ex: number) => {
      const r = c.getBoundingClientRect();
      const L = lay(r.width);
      const px = ex - r.left;
      let bi = -1, bd = 40;
      L.xs.forEach((v, k) => { const d = Math.abs(v - S.current.q * L.sp + r.width * L.cx - px); if (d < bd) { bd = d; bi = k; } });
      return bi;
    };
    const lay = (W: number) => {
      const mob = W < 700;
      const sp = mob ? 92 : Math.max(120, W * 0.105);
      const gap = sp * 0.6;
      const xs: number[] = [];
      const gi: number[] = [];
      let k = 0;
      nm.current.forEach((g, a) => g.forEach(() => { xs.push(k * sp + a * gap); gi.push(a); k++; }));
      return { sp, xs, gi, cx: mob ? 0.5 : 0.56, mob };
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const html = document.documentElement;
      const on = html.dataset.on ?? "";
      if (!/^s[0-3]$/.test(on)) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      const W = c.clientWidth, H = c.clientHeight;
      if (!W || !H) return;
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      const fl = html.dataset.theme === "dark";
      const red = st.reduce;
      const tm = red ? 0 : (performance.now() - t0) / 1000;
      const s0 = st.bs.indexOf("s0");
      const u = s0 < 0 ? 0 : st.f - s0;
      const g = Math.round(cl(u, 0, 3));
      const G = nm.current;
      const fr = cl(u - g + 0.5);
      const n = G[g]?.length ?? 1;
      const j = Math.min(n - 1, Math.floor(fr * n));
      if (g !== S.current.on) { S.current.on = g; setOn(g); }
      if (j !== S.current.it) { S.current.it = j; setIt(j); }
      const L = lay(W);
      const first = G.slice(0, g).reduce((a, b) => a + b.length, 0);
      const qt = first + cl(fr * n - 0.5, 0, n - 1);
      const qf = L.xs[Math.min(L.xs.length - 1, Math.floor(qt))], qn = L.xs[Math.min(L.xs.length - 1, Math.ceil(qt))];
      const tx = qf + (qn - qf) * (qt - Math.floor(qt));
      S.current.q += ((tx / L.sp) - S.current.q) * (red ? 1 : 0.08);
      const off = W * L.cx - S.current.q * L.sp;
      const cy = H * 0.56;
      const A = Math.min(H * 0.24, L.mob ? 44 : 70);
      const kf = TAU / (L.sp * 2.2);
      const rot = S.current.q * 0.9 + tm * 0.35;
      const ph = (sx: number) => (sx - off) * kf + rot;
      const ink = fl ? "#ff8c2e" : "#f0f1f2";
      const dim = fl ? "#5a2c08" : "#55575a";
      const blue = fl ? "#ff8c2e" : "#2a3bff";
      const fm = getComputedStyle(html).getPropertyValue(fl ? "--fs" : "--fm").trim() || "monospace";
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      x.lineWidth = fl ? 2 : 1;
      const st2 = fl ? 6 : 3;
      for (const sg of [1, -1]) {
        for (let sx = 0; sx < W; sx += st2) {
          const a = ph(sx), b = ph(sx + st2);
          const z = Math.cos(a) * sg;
          const y0 = cy + A * Math.sin(a) * sg, y1 = cy + A * Math.sin(b) * sg;
          const fade = cl(Math.min(sx, W - sx) / (W * 0.12));
          if (fl) {
            if (z < -0.2) continue;
            x.globalAlpha = 1;
            x.fillStyle = z > 0.3 ? ink : dim;
            x.fillRect(Math.round(sx), Math.round(y0) - 1, 2, 2);
          } else {
            x.globalAlpha = (0.18 + 0.62 * (z * 0.5 + 0.5)) * fade;
            x.strokeStyle = ink;
            x.lineWidth = 0.6 + (z * 0.5 + 0.5) * 1.1;
            x.beginPath(); x.moveTo(sx, y0); x.lineTo(sx + st2, y1); x.stroke();
          }
        }
      }
      x.lineWidth = 1;
      const mn = L.sp / 3;
      const s1 = Math.floor(-off / mn) - 1;
      for (let k = s1; k * mn + off < W + mn; k++) {
        const sx = k * mn + off;
        if (L.xs.some((v) => Math.abs(v + off - sx) < mn * 0.5)) continue;
        const a = ph(sx);
        const fade = cl(Math.min(sx, W - sx) / (W * 0.12));
        x.globalAlpha = (fl ? 0.9 : 0.22) * fade;
        x.strokeStyle = fl ? dim : ink;
        x.beginPath(); x.moveTo(sx, cy + A * Math.sin(a)); x.lineTo(sx, cy - A * Math.sin(a)); x.stroke();
      }
      x.textBaseline = "alphabetic";
      const ly = cy - A - (L.mob ? 26 : 34);
      L.xs.forEach((v, k) => {
        const sx = v + off;
        if (sx < -160 || sx > W + 160) return;
        const a = ph(sx);
        const ya = cy + A * Math.sin(a), yb = cy - A * Math.sin(a);
        const za = Math.cos(a);
        const gk = L.gi[k];
        const act = gk === g;
        const cur = act && k === first + j;
        const hv = S.current.hov === k;
        const fade = cl(Math.min(sx, W - sx) / (W * 0.1));
        const al = (act ? 1 : 0.32) * fade;
        x.globalAlpha = al;
        x.strokeStyle = ink; x.fillStyle = ink;
        if (!fl) x.setLineDash([3, 3]);
        x.beginPath(); x.moveTo(sx, ya); x.lineTo(sx, yb); x.stroke();
        x.setLineDash([]);
        const nd = (y: number, z: number) => {
          const r = cur ? 5 + 2 * Math.sin(tm * 4) : 3.2;
          x.globalAlpha = al * (0.45 + 0.55 * (z * 0.5 + 0.5));
          x.fillStyle = cur || hv ? blue : ink;
          if (fl) x.fillRect(Math.round(sx - r / 2), Math.round(y - r / 2), Math.round(r), Math.round(r));
          else { x.beginPath(); x.ellipse(sx, y, r * 0.7, r, 0, 0, TAU); x.fill(); }
        };
        nd(ya, za); nd(yb, -za);
        const top = Math.min(ya, yb);
        x.globalAlpha = al * (cur ? 0.9 : 0.5);
        x.strokeStyle = ink;
        x.beginPath(); x.moveTo(sx, top - 6); x.lineTo(sx, ly + 6); x.lineTo(sx + 8, ly + 6); x.stroke();
        const lab = (G.flat()[k] ?? "").toUpperCase();
        x.font = fl ? `400 ${L.mob ? 10 : 11}px ${fm}` : `500 ${L.mob ? 9.5 : 10.5}px ${fm}`;
        const words = lab.split(" ");
        const lines: string[] = [];
        let cur2 = "";
        words.forEach((w) => { const nx = cur2 ? cur2 + " " + w : w; if (x.measureText(nx).width > L.sp * 0.88 && cur2) { lines.push(cur2); cur2 = w; } else cur2 = nx; });
        if (cur2) lines.push(cur2);
        const lh = L.mob ? 12 : 13;
        const bw = Math.max(...lines.map((l) => x.measureText(l).width)) + 12;
        const by = ly - lines.length * lh - 4;
        x.globalAlpha = al;
        if (cur) {
          x.fillStyle = ink; x.fillRect(Math.round(sx) + 0.5, Math.round(by), Math.round(bw), lines.length * lh + 8);
          x.fillStyle = fl ? "#000" : "#0a0a0a";
        } else if (hv) {
          x.strokeStyle = ink; x.strokeRect(Math.round(sx) + 0.5, Math.round(by) + 0.5, Math.round(bw), lines.length * lh + 8);
          x.fillStyle = ink;
        } else x.fillStyle = ink;
        lines.forEach((l, q) => x.fillText(l, sx + 6, by + lh * (q + 1)));
        if (!L.mob || act) {
          x.globalAlpha = al * 0.7;
          x.fillStyle = fl ? ink : "#8a8c8e";
          x.font = fl ? `400 10px ${fm}` : `500 9px ${fm}`;
          x.fillText(`${hx(k + 1)}.${String(Math.floor(((k * 7919) % 900) + 100))}`, sx + 8, Math.max(ya, yb) + 18);
        }
      });
      if (!fl) {
        for (let p = 0; p < 6; p++) {
          const sx = (((tm * (40 + p * 9) + p * 230) % (W + 80)) + W + 80) % (W + 80) - 40;
          const a = ph(sx);
          const y = cy + A * Math.sin(a) * (p % 2 ? 1 : -1);
          x.globalAlpha = 0.9 * cl(Math.min(sx, W - sx) / (W * 0.12));
          x.fillStyle = p % 3 === 0 ? blue : ink;
          x.fillRect(sx - 1.5, y - 1.5, 3, 3);
        }
      }
      x.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    const mv = (e: PointerEvent) => { S.current.hov = pick(e.clientX); c.style.cursor = S.current.hov >= 0 ? "pointer" : ""; };
    const lv = () => { S.current.hov = -1; };
    const ck = (e: MouseEvent) => {
      const k = pick(e.clientX);
      if (k < 0) return;
      const G = nm.current;
      let a = 0, b = k;
      while (a < G.length && b >= G[a].length) { b -= G[a].length; a++; }
      const el = document.getElementById(`s-${SERVICES[a]?.id}`);
      if (!el) return;
      const top = el.getBoundingClientRect().top + scrollY;
      st.go(top + ((b + 0.5) / G[a].length - 0.5) * innerHeight);
    };
    c.addEventListener("pointermove", mv);
    c.addEventListener("pointerleave", lv);
    c.addEventListener("click", ck);
    return () => { cancelAnimationFrame(raf); c.removeEventListener("pointermove", mv); c.removeEventListener("pointerleave", lv); c.removeEventListener("click", ck); };
  }, []);

  const g = t.svc[on];
  return (
    <div className="hx">
      <div className="hx-p" key={`${on}-${t.svcH}`} aria-hidden="true">
        <p className="sm"><b className="hx-c">{hx(on + 1)}</b>{t.stage} {on + 1} / 4</p>
        <h3>{g.t}</h3>
        <p className="p">{g.d}</p>
        <ol className="hx-l">
          {g.it.map((q, i) => (
            <li key={q.t} className={i === it ? "on" : ""}>
              <b>{q.t}</b>
              <span>{q.d}</span>
            </li>
          ))}
        </ol>
        <p className="sm">{t.stack}: {SERVICES[on].stack}</p>
      </div>
      <canvas ref={cv} className="hx-cv" aria-hidden="true" />
    </div>
  );
}
