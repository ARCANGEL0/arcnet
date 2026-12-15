"use client";
import { useEffect, useRef } from "react";
import { SERVICES } from "@/lib/data";
import { st, cv as CV } from "@/lib/st";
import { useT } from "@/lib/lang";

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t: number) => t * t * (3 - 2 * t);
const hx = (n: number) => "0x" + n.toString(16).padStart(2, "0").toUpperCase();
const hs = (a: number, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const CLS = ["bldg", "node", "trace", "via", "edge", "pad", "bus", "roof"];
type Rc = { x: number; y: number; w: number; h: number; k: number };
type Nz = { i: number; t0: number; life: number; c: string; p: number };

export default function Grid() {
  const t = useT();
  const cv = useRef<HTMLCanvasElement>(null);
  const tx = useRef(t.svc);
  tx.current = t.svc;
  const S = useRef({ hov: -1, rc: [] as Rc[], nz: [] as Nz[], lt: 0, sp: 0, on: -1, ga: 0 });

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
    const brk = (bx: number, by: number, w: number, h: number, L: number) => {
      x.beginPath();
      x.moveTo(bx, by + L); x.lineTo(bx, by); x.lineTo(bx + L, by);
      x.moveTo(bx + w - L, by); x.lineTo(bx + w, by); x.lineTo(bx + w, by + L);
      x.moveTo(bx + w, by + h - L); x.lineTo(bx + w, by + h); x.lineTo(bx + w - L, by + h);
      x.moveTo(bx + L, by + h); x.lineTo(bx, by + h); x.lineTo(bx, by + h - L);
      x.stroke();
    };
    const pick = (ex: number, ey: number) => {
      const r = c.getBoundingClientRect();
      const px = ex - r.left, py = ey - r.top;
      const f = S.current.rc.find((q) => px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h);
      return f ? f.k : -1;
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const html = document.documentElement;
      if (!/^s[0-3]$/.test(html.dataset.on ?? "")) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      const W = c.clientWidth, H = c.clientHeight;
      if (!W || !H) return;
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      const v = CV.on;
      if (v < 0.02 || !CV.a.length) return;
      const fl = html.dataset.theme === "dark";
      const red = st.reduce;
      const now = performance.now();
      const tm = red ? 99 : (now - t0) / 1000;
      const dt = Math.min(0.1, (now - (S.current.lt || now)) / 1000);
      S.current.lt = now;
      const mob = W < 700;
      const G = tx.current;
      const s0 = st.bs.indexOf("s0");
      const u = s0 < 0 ? 0 : cl(st.f - s0, 0, 3);
      const g = Math.round(u);
      const n = G[g].it.length;
      const j = Math.min(n - 1, Math.floor(cl(u - g + 0.5) * n));
      if (g !== S.current.on) { S.current.on = g; S.current.ga = tm; }
      const base = G.slice(0, g).reduce((a, q) => a + q.it.length, 0);
      const ink = fl ? "#ff8c2e" : "#f0f1f2";
      const mid = fl ? "#b35f14" : "#8a8c8e";
      const acc = fl ? "#ff8c2e" : "#2a3bff";
      const bgc = fl ? "#000" : "rgba(10,10,10,.74)";
      const cs = getComputedStyle(html);
      const fm = cs.getPropertyValue(fl ? "--fs" : "--fm").trim() || "monospace";
      const fb = cs.getPropertyValue(fl ? "--fs" : "--fb").trim() || "sans-serif";
      x.textBaseline = "alphabetic";
      x.lineWidth = 1;

      if (!fl && !red) {
        const sy = ((tm * 90) % (H + 200)) - 100;
        const gr = x.createLinearGradient(0, sy - 60, 0, sy);
        gr.addColorStop(0, "rgba(240,241,242,0)"); gr.addColorStop(1, "rgba(240,241,242,.05)");
        x.globalAlpha = v; x.fillStyle = gr; x.fillRect(0, sy - 60, W, 60);
      }

      const nz = S.current.nz;
      const cap = fl ? 3 : mob ? 3 : 7;
      S.current.sp += dt * (fl ? 1.2 : 3) * (red ? 0 : 1);
      while (S.current.sp > 1 && CV.n.length) {
        S.current.sp -= 1;
        if (nz.length >= cap) break;
        const i = Math.floor(Math.random() * CV.n.length);
        const q = CV.n[i];
        if (q[0] < 40 || q[0] > W - 40 || q[1] < 120 || q[1] > H - 40) continue;
        nz.push({ i, t0: tm, life: 0.8 + Math.random() * 1.4, c: CLS[Math.floor(Math.random() * CLS.length)], p: 0.5 + Math.random() * 0.4 });
      }
      S.current.nz = nz.filter((q) => tm - q.t0 < q.life);
      x.font = fl ? `400 10px ${fm}` : `500 9.5px ${fm}`;
      S.current.nz.forEach((q) => {
        const p = CV.n[q.i];
        if (!p) return;
        const age = (tm - q.t0) / q.life;
        const a = Math.min(1, age * 8, (1 - age) * 5) * v;
        const w = p[2] * 2.4, h = p[2] * 2.4;
        const bx = Math.round(p[0] - w / 2) + 0.5, by = Math.round(p[1] - h) + 0.5;
        x.globalAlpha = a * (fl ? 0.8 : 0.55);
        x.strokeStyle = mid;
        x.strokeRect(bx, by, Math.round(w), Math.round(h));
        x.globalAlpha = a * 0.8;
        x.fillStyle = mid;
        x.fillText(`${q.c} ${q.p.toFixed(2)}`, bx, by - 4);
      });

      const rc: Rc[] = [];
      const ap = (tm - S.current.ga);
      for (let b = 0; b < n; b++) {
        const q = CV.a[base + b];
        if (!q) continue;
        const cur = b === j;
        const hv = S.current.hov === base + b;
        const pp = red ? 1 : sm(cl(ap * 2.4 - b * 0.25));
        if (pp <= 0) continue;
        const r = q[2] * (cur ? 1.15 : 1);
        const w = r * 2.3 * (0.6 + 0.4 * pp), h = r * 2.1 * (0.6 + 0.4 * pp);
        const bx = Math.round(q[0] - w / 2) + 0.5, by = Math.round(q[1] - h / 2) + 0.5;
        const nm = G[g].it[b].t.toLowerCase();
        const cf = (0.9 + hs(base + b) * 0.08 + Math.sin(tm * 2 + b) * 0.008).toFixed(2);
        x.globalAlpha = v * (cur ? 1 : 0.75) * pp;
        x.strokeStyle = cur ? acc : ink;
        x.lineWidth = cur || hv ? 2 : 1;
        brk(bx, by, w, h, Math.min(16, w * 0.22));
        if (!cur) { x.setLineDash([2, 4]); x.lineWidth = 1; x.globalAlpha *= 0.6; x.strokeRect(bx, by, w, h); x.setLineDash([]); }
        if (cur) {
          x.globalAlpha = v * 0.8;
          x.beginPath(); x.moveTo(q[0] - 6, q[1]); x.lineTo(q[0] + 6, q[1]); x.moveTo(q[0], q[1] - 6); x.lineTo(q[0], q[1] + 6); x.stroke();
        }
        x.lineWidth = 1;
        const lab = mob && !cur ? cf : `${nm}  ${cf}`;
        x.font = fl ? `400 11px ${fm}` : `600 10px ${fm}`;
        const lw = x.measureText(lab).width + 10;
        x.globalAlpha = v * (cur ? 1 : 0.85) * pp;
        x.fillStyle = cur ? acc : fl ? "#000" : "rgba(240,241,242,.9)";
        const lx = Math.min(bx, W - lw - 6);
        x.fillRect(lx - 0.5, by - 16, lw, 15);
        if (fl && !cur) { x.strokeStyle = ink; x.strokeRect(lx, by - 15.5, lw - 1, 14); }
        x.fillStyle = cur ? (fl ? "#000" : "#fff") : fl ? ink : "#0a0a0a";
        x.fillText(lab, lx + 4.5, by - 5);
        x.fillStyle = mid; x.globalAlpha = v * 0.8 * pp;
        x.font = fl ? `400 9px ${fm}` : `500 9px ${fm}`;
        x.fillText(`id ${hx(base + b + 1)}  ${Math.round(q[0])},${Math.round(q[1])}`, bx, by + h + 12);
        rc.push({ x: bx, y: by - 16, w, h: h + 16, k: base + b });

        if (!cur) continue;
        const it = G[g].it[b];
        const fw = mob ? Math.min(W - 28, 360) : 310;
        x.font = fl ? `400 12px ${fb}` : `400 13px ${fb}`;
        const lines = wrap(it.d, fw - 30).slice(0, 6);
        const lh = fl ? 15 : 17;
        const fh = 50 + lines.length * lh + 12;
        let fx: number, fy: number, pts: [number, number][];
        if (mob) {
          fx = 14; fy = H - fh - 22;
          pts = [[q[0], by + h], [q[0], fy - 16], [Math.min(Math.max(q[0], fx + 24), fx + fw - 24), fy]];
        } else {
          const right = bx + w + 60 + fw < W - 20;
          fx = right ? bx + w + 60 : bx - 60 - fw;
          fy = cl(by - 20, 230, H - fh - 70);
          const ex = right ? bx + w : bx, ey = by + 12;
          const mx = right ? fx - 22 : fx + fw + 22;
          pts = [[ex, ey], [mx - (right ? 1 : -1) * Math.min(30, Math.abs(fy + 20 - ey)), ey], [mx, fy + 20], [right ? fx : fx + fw, fy + 20]];
        }
        const lp = red ? 1 : sm(cl((tm - S.current.ga) * 2 - 0.2));
        let tot = 0;
        for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        let rem = tot * lp;
        x.globalAlpha = v; x.strokeStyle = acc; x.lineWidth = fl ? 2 : 1;
        x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length && rem > 0; i++) {
          const [ax, ay] = pts[i - 1], [cx, cy] = pts[i];
          const sl = Math.hypot(cx - ax, cy - ay), ff = Math.min(1, rem / sl);
          x.lineTo(ax + (cx - ax) * ff, ay + (cy - ay) * ff); rem -= sl;
        }
        x.stroke();
        x.fillStyle = acc; x.fillRect(pts[0][0] - 2, pts[0][1] - 2, 4, 4);
        if (lp < 0.6) continue;
        const ch = 12;
        const path = () => { x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + fw - ch, fy); x.lineTo(fx + fw, fy + ch); x.lineTo(fx + fw, fy + fh); x.lineTo(fx, fy + fh); x.closePath(); };
        x.globalAlpha = v; x.fillStyle = bgc; path(); x.fill();
        x.strokeStyle = ink; x.lineWidth = 1; x.save(); x.translate(0.5, 0.5); path(); x.stroke(); x.restore();
        x.fillStyle = acc; x.fillRect(fx, fy, 3, fh);
        x.fillStyle = mid; x.font = fl ? `400 10px ${fm}` : `500 9.5px ${fm}`;
        x.fillText(`${hx(g + 1)} ${G[g].t.toUpperCase()}  /  ${String(b + 1).padStart(2, "0")} OF ${String(n).padStart(2, "0")}`, fx + 16, fy + 19);
        x.fillStyle = ink; x.font = fl ? `400 14px ${fm}` : `600 13px ${fm}`;
        x.fillText(it.t.toUpperCase(), fx + 16, fy + 39);
        x.fillStyle = fl ? ink : "#c9cbcd"; x.font = fl ? `400 12px ${fb}` : `400 13px ${fb}`;
        lines.forEach((l, i) => x.fillText(l, fx + 16, fy + 60 + i * lh));
        rc.push({ x: fx, y: fy, w: fw, h: fh, k: base + b });
      }
      S.current.rc = rc;

      if (!mob) {
        const hd = c.parentElement?.querySelector(".sv-h")?.getBoundingClientRect();
        const y0 = Math.max(250, (hd ? hd.bottom - c.getBoundingClientRect().top : 230) + 26);
        x.save(); x.translate(0, y0 - 250);
        x.globalAlpha = v;
        x.fillStyle = mid; x.font = fl ? `400 10px ${fm}` : `500 10px ${fm}`;
        x.fillText(`${hx(g + 1)} / 04`, 40, 250);
        x.fillStyle = ink; x.font = fl ? `400 18px ${fm}` : `600 17px ${fm}`;
        x.fillText(G[g].t.toUpperCase(), 40, 274);
        x.fillStyle = fl ? ink : "#c9cbcd"; x.font = fl ? `400 12px ${fb}` : `400 14px ${fb}`;
        const dl = wrap(G[g].d, 300);
        dl.forEach((l, i) => x.fillText(l, 40, 298 + i * 19));
        const sy = 298 + dl.length * 19 + 10;
        x.fillStyle = mid; x.font = fl ? `400 10px ${fm}` : `500 10px ${fm}`;
        x.fillText(SERVICES[g].stack, 40, sy);
        G.forEach((q, a) => {
          x.globalAlpha = v * (a === g ? 1 : 0.45);
          x.fillStyle = a === g ? acc : mid;
          x.fillRect(40 + a * 22, sy + 16, 16, 3);
        });
        x.restore();
        if (!fl) {
          x.globalAlpha = v * 0.7; x.fillStyle = mid; x.font = `500 10px ${fm}`;
          const fr = String(Math.floor(tm * 60) % 1000000).padStart(6, "0");
          x.fillText(`arc-det  frame ${fr}  det ${String(n + S.current.nz.length).padStart(2, "0")}  conf>0.50`, W - 330, H - 38);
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
      st.go(el.getBoundingClientRect().top + scrollY + ((b + 0.5) / G[a].it.length - 0.5) * innerHeight);
    };
    c.addEventListener("pointermove", mv);
    c.addEventListener("pointerleave", lv);
    c.addEventListener("click", ck);
    return () => { cancelAnimationFrame(raf); c.removeEventListener("pointermove", mv); c.removeEventListener("pointerleave", lv); c.removeEventListener("click", ck); };
  }, []);

  return <canvas ref={cv} className="gd" aria-hidden="true" />;
}
