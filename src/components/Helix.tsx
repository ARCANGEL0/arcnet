"use client";
import { useEffect, useRef } from "react";
import { SERVICES } from "@/lib/data";
import { st } from "@/lib/st";
import { useT } from "@/lib/lang";

const TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t: number) => t * t * (3 - 2 * t);
const hx = (n: number) => "0x" + n.toString(16).padStart(2, "0").toUpperCase();
type Fr = { x: number; y: number; w: number; h: number; k: number };

export default function Helix() {
  const t = useT();
  const cv = useRef<HTMLCanvasElement>(null);
  const tx = useRef(t.svc);
  tx.current = t.svc;
  const S = useRef({ lt: 0, on: -1, q: 0, hov: -1, ga: 0, fr: [] as Fr[], band: [0, 0], xs: [] as number[], off: 0 });

  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const x = c.getContext("2d")!;
    let raf = 0;
    const t0 = performance.now();
    const wrap = (s: string, mw: number) => {
      const out: string[] = [];
      let ln = "";
      s.split(" ").forEach((w) => { const nx = ln ? ln + " " + w : w; if (x.measureText(nx).width > mw && ln) { out.push(ln); ln = w; } else ln = nx; });
      if (ln) out.push(ln);
      return out;
    };
    const pick = (ex: number, ey: number) => {
      const r = c.getBoundingClientRect();
      const px = ex - r.left, py = ey - r.top;
      const f = S.current.fr.find((q) => px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h);
      if (f) return f.k;
      const [b0, b1] = S.current.band;
      if (py < b0 || py > b1) return -1;
      let bi = -1, bd = 30;
      S.current.xs.forEach((v, k) => { const d = Math.abs(v + S.current.off - px); if (d < bd) { bd = d; bi = k; } });
      return bi;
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
      const now = performance.now();
      const dtf = Math.min(0.1, (now - (S.current.lt || now)) / 1000);
      S.current.lt = now;
      const tm = red ? 99 : (now - t0) / 1000;
      const G = tx.current;
      const mob = W < 700;
      const s0 = st.bs.indexOf("s0");
      const u = s0 < 0 ? 0 : st.f - s0;
      const g = Math.round(cl(u, 0, 3));
      const fr = cl(u - g + 0.5);
      const n = G[g]?.it.length ?? 1;
      const j = Math.min(n - 1, Math.floor(fr * n));
      if (g !== S.current.on) { S.current.on = g; S.current.ga = tm; }
      const sp = mob ? 70 : Math.max(118, W * 0.1);
      const gap = sp * 0.75;
      const xs: number[] = [], gi: number[] = [], li: number[] = [];
      let kk = 0;
      G.forEach((q, a) => q.it.forEach((_, b) => { xs.push(kk * sp + a * gap); gi.push(a); li.push(b); kk++; }));
      const first = gi.indexOf(g);
      const gc = (xs[first] + xs[first + n - 1]) / 2;
      const tgt = mob ? xs[first + j] : gc;
      S.current.q += (tgt - S.current.q) * (red ? 1 : 1 - Math.exp(-dtf * 4.5));
      const off = W * (mob ? 0.5 : 0.52) - S.current.q;
      const cy = mob ? H * (fl ? 0.8 : 0.85) : H * (fl ? 0.64 : 0.7);
      const A = mob ? 30 : Math.min(H * 0.06, 50);
      S.current.xs = xs; S.current.off = off; S.current.band = [cy - A - 20, cy + A + 44];
      const kf = TAU / (sp * 2.4);
      const rot = tm * 0.4;
      const ph = (sx: number) => (sx - off) * kf + rot;
      const ink = fl ? "#ff8c2e" : "#f0f1f2";
      const dim = fl ? "#5a2c08" : "#55575a";
      const mid = fl ? "#b35f14" : "#8a8c8e";
      const blue = fl ? "#ff8c2e" : "#2a3bff";
      const bgc = fl ? "#000" : "rgba(10,10,10,.72)";
      const fm = getComputedStyle(html).getPropertyValue(fl ? "--fs" : "--fm").trim() || "monospace";
      const fb = getComputedStyle(html).getPropertyValue(fl ? "--fs" : "--fb").trim() || "sans-serif";
      const edge = (sx: number) => cl(Math.min(sx, W - sx) / (W * 0.1));
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      x.textBaseline = "alphabetic";

      const st2 = fl ? 6 : 3;
      for (const sg of [1, -1]) {
        for (let sx = 0; sx < W; sx += st2) {
          const a = ph(sx), b = ph(sx + st2);
          const z = Math.cos(a) * sg;
          const y0 = cy + A * Math.sin(a) * sg, y1 = cy + A * Math.sin(b) * sg;
          if (fl) {
            if (z < -0.2) continue;
            x.globalAlpha = edge(sx) > 0.3 ? 1 : 0.4;
            x.fillStyle = z > 0.3 ? ink : dim;
            x.fillRect(Math.round(sx), Math.round(y0) - 1, 2, 2);
          } else {
            x.globalAlpha = (0.16 + 0.6 * (z * 0.5 + 0.5)) * edge(sx);
            x.strokeStyle = ink;
            x.lineWidth = 0.6 + (z * 0.5 + 0.5) * 1.1;
            x.beginPath(); x.moveTo(sx, y0); x.lineTo(sx + st2, y1); x.stroke();
          }
        }
      }
      x.lineWidth = 1;
      const mn = sp / 4;
      for (let k = Math.floor(-off / mn) - 1; k * mn + off < W + mn; k++) {
        const sx = k * mn + off;
        if (xs.some((v) => Math.abs(v + off - sx) < mn * 0.6)) continue;
        const a = ph(sx);
        x.globalAlpha = (fl ? 0.8 : 0.18) * edge(sx);
        x.strokeStyle = fl ? dim : ink;
        x.beginPath(); x.moveTo(sx, cy + A * Math.sin(a)); x.lineTo(sx, cy - A * Math.sin(a)); x.stroke();
      }

      const nodes: { sx: number; ya: number; yb: number; k: number }[] = [];
      xs.forEach((v, k) => {
        const sx = v + off;
        if (sx < -40 || sx > W + 40) return;
        const a = ph(sx);
        const ya = cy + A * Math.sin(a), yb = cy - A * Math.sin(a);
        const za = Math.cos(a);
        const act = gi[k] === g;
        const cur = act && li[k] === j;
        const hv = S.current.hov === k;
        const al = (act ? 1 : 0.35) * edge(sx);
        x.globalAlpha = al;
        x.strokeStyle = ink;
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
        if (!act || mob) {
          x.globalAlpha = al * 0.75;
          x.fillStyle = mid;
          x.font = fl ? `400 10px ${fm}` : `500 9px ${fm}`;
          x.fillText(hx(k + 1), sx - 10, cy + A + 18);
        }
        nodes.push({ sx, ya, yb, k });
      });

      x.globalAlpha = 1;
      G.forEach((q, a) => {
        const k0 = gi.indexOf(a), k1 = k0 + q.it.length - 1;
        const x0 = xs[k0] + off - 14, x1 = xs[k1] + off + 14;
        if (x1 < 0 || x0 > W) return;
        const act = a === g;
        const by = cy + A + (mob ? 30 : 34);
        x.globalAlpha = (act ? 0.9 : 0.35) * cl(Math.min(x1, W - x0) / (W * 0.1));
        x.strokeStyle = act ? ink : mid;
        x.beginPath(); x.moveTo(x0, by - 6); x.lineTo(x0, by); x.lineTo(x1, by); x.lineTo(x1, by - 6); x.stroke();
        if (mob && !act) return;
        x.fillStyle = act ? ink : mid;
        x.font = fl ? `400 11px ${fm}` : `500 10.5px ${fm}`;
        const lab = `${hx(a + 1)}  ${q.t.toUpperCase()}`;
        x.fillText(lab, x0, by + 16);
        if (act && !mob) {
          x.fillStyle = mid;
          x.font = fl ? `400 10px ${fm}` : `500 10px ${fm}`;
          x.fillText(SERVICES[a].stack, x0, by + 31);
        }
      });

      const frs: Fr[] = [];
      const dt = tm - S.current.ga;
      const fw = mob ? Math.min(W - 28, 360) : Math.min(270, Math.max(210, sp * 1.85));
      nodes.filter((q) => gi[q.k] === g && (!mob || li[q.k] === j)).forEach((q) => {
        const b = li[q.k];
        const up = mob ? true : b % 2 === 0;
        const cur = b === j;
        const p = red ? 1 : sm(cl(dt * 2.2 - b * 0.22));
        if (p <= 0) return;
        const it = G[g].it[b];
        x.font = fl ? `400 12px ${fb}` : `400 12.5px ${fb}`;
        const lines = wrap(it.d, fw - 24).slice(0, fl ? 3 : 4);
        const lh = fl ? 15 : 16.5;
        const fh = 44 + lines.length * lh + 10;
        const y0 = up ? Math.min(q.ya, q.yb) - 6 : Math.max(q.ya, q.yb) + 6;
        const ry = up ? cy - A - (mob ? 26 : 34) : cy + A + 64;
        const dg = 16;
        const fx = mob ? 14 : Math.min(W - fw - 16, q.sx + dg + 10);
        const fy = up ? ry - dg - fh : ry + dg;
        const ex = mob ? Math.min(Math.max(q.sx, fx + 20), fx + fw - 20) : q.sx + dg;
        const pts: [number, number][] = mob
          ? [[q.sx, y0], [q.sx, ry], [ex, up ? ry - dg : ry + dg]]
          : [[q.sx, y0], [q.sx, ry], [ex, up ? ry - dg : ry + dg], [fx, up ? ry - dg : ry + dg]];
        let L = 0;
        for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        let rem = L * cl(p * 1.6);
        x.globalAlpha = cur ? 1 : 0.7;
        x.strokeStyle = cur ? (fl ? ink : blue) : ink;
        x.lineWidth = fl ? 2 : 1;
        x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length && rem > 0; i++) {
          const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
          const sl = Math.hypot(bx - ax, by - ay), f = Math.min(1, rem / sl);
          x.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f);
          rem -= sl;
        }
        x.stroke();
        x.fillStyle = cur ? (fl ? ink : blue) : ink;
        x.fillRect(pts[0][0] - 2, pts[0][1] - 2, 4, 4);
        const fp = cl((p - 0.5) * 2);
        if (fp <= 0) return;
        const vis = Math.round(fh * fp);
        const yy = up ? fy + fh - vis : fy;
        const ch = 10;
        x.save();
        x.beginPath(); x.rect(fx - 2, yy - 2, fw + 4, vis + 4); x.clip();
        x.globalAlpha = 1;
        x.fillStyle = bgc;
        const path = () => { x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + fw - ch, fy); x.lineTo(fx + fw, fy + ch); x.lineTo(fx + fw, fy + fh); x.lineTo(fx, fy + fh); x.closePath(); };
        path(); x.fill();
        x.globalAlpha = cur ? 1 : 0.55;
        x.strokeStyle = ink; x.lineWidth = cur && fl ? 2 : 1;
        x.save(); x.translate(0.5, 0.5); path(); x.stroke(); x.restore();
        if (cur) { x.fillStyle = fl ? ink : blue; x.fillRect(fx, fy, 3, fh); }
        x.globalAlpha = cur ? 1 : 0.8;
        x.fillStyle = mid;
        x.font = fl ? `400 10px ${fm}` : `500 9.5px ${fm}`;
        x.fillText(`${hx(q.k + 1)} / ${String(b + 1).padStart(2, "0")}`, fx + 14, fy + 17);
        x.fillStyle = ink;
        x.font = fl ? `400 13px ${fm}` : `600 12px ${fm}`;
        x.fillText(it.t.toUpperCase(), fx + 14, fy + 35);
        x.fillStyle = fl ? ink : "#c9cbcd";
        x.globalAlpha = cur ? 1 : 0.7;
        x.font = fl ? `400 12px ${fb}` : `400 12.5px ${fb}`;
        lines.forEach((l, i) => x.fillText(l, fx + 14, fy + 54 + i * lh));
        if (!fl && cur && !red) {
          const sy = fy + ((tm * 60) % fh);
          x.globalAlpha = 0.08; x.fillStyle = ink; x.fillRect(fx, sy, fw, 2);
        }
        x.restore();
        frs.push({ x: fx, y: fy, w: fw, h: fh, k: q.k });
      });
      S.current.fr = frs;

      if (!fl) {
        for (let p = 0; p < 6; p++) {
          const sx = (((tm * (40 + p * 9) + p * 230) % (W + 80)) + W + 80) % (W + 80) - 40;
          const a = ph(sx);
          const y = cy + A * Math.sin(a) * (p % 2 ? 1 : -1);
          x.globalAlpha = 0.9 * edge(sx);
          x.fillStyle = p % 3 === 0 ? blue : ink;
          x.fillRect(sx - 1.5, y - 1.5, 3, 3);
        }
      }
      x.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    const mv = (e: PointerEvent) => { S.current.hov = pick(e.clientX, e.clientY); c.style.cursor = S.current.hov >= 0 ? "pointer" : ""; };
    const lv = () => { S.current.hov = -1; };
    const ck = (e: MouseEvent) => {
      const k = pick(e.clientX, e.clientY);
      if (k < 0) return;
      const G = tx.current;
      let a = 0, b = k;
      while (a < G.length && b >= G[a].it.length) { b -= G[a].it.length; a++; }
      const el = document.getElementById(`s-${SERVICES[a]?.id}`);
      if (!el) return;
      const top = el.getBoundingClientRect().top + scrollY;
      st.go(top + ((b + 0.5) / G[a].it.length - 0.5) * innerHeight);
    };
    c.addEventListener("pointermove", mv);
    c.addEventListener("pointerleave", lv);
    c.addEventListener("click", ck);
    return () => { cancelAnimationFrame(raf); c.removeEventListener("pointermove", mv); c.removeEventListener("pointerleave", lv); c.removeEventListener("click", ck); };
  }, []);

  return (
    <div className="hx">
      <canvas ref={cv} className="hx-cv" aria-hidden="true" />
    </div>
  );
}
