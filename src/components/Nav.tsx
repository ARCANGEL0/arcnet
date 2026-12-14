"use client";
import { useEffect, useRef, useState } from "react";
import Ic from "./Ic";
import Flag from "./Flag";
import { CONTACT } from "@/lib/data";
import { st, sub } from "@/lib/st";
import { LANGS, LNAME } from "@/lib/i18n";
import { setLang, useLang, useT } from "@/lib/lang";

const PX: [number, number][] = [
  "....XXXXXXX....",
  "...X.......X...",
  "....XXXXXXX....",
  "...............",
  "......XXX......",
  "X.....XXX.....X",
  "XX....XXX....XX",
  "X.X..XXXXX..X.X",
  "XX.XXXXXXXXX.XX",
  ".XX.XXXXXXX.XX.",
  "..XX.XXXXX.XX..",
  "...X..XXX..X...",
  "......X.X......",
].flatMap((r, y) => r.split("").flatMap((c, x) => (c === "X" ? [[x, y] as [number, number]] : [])));

const GF: Record<string, number[][][]> = {
  L: [[[0, 6], [2, 0], [4, 6]]],
  R: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]], [[2, 3], [4, 6]]],
  C: [[[4, 0], [1, 0], [0, 1], [0, 5], [1, 6], [4, 6]]],
  A: [[[0, 6], [0, 2], [2, 0], [4, 2], [4, 6]], [[0, 4], [4, 4]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3], [2, 3]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  M: [[[0, 0], [0, 6], [4, 6]]],
  O: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]]],
};
const WD = "LRCANGEMO".split("").map((c, i) => GF[c].map((ln) => ln.map(([x, y]) => [x + i * 7, y + 1])));
const WP = WD.flatMap((g) => g.map((ln) => "M" + ln.map(([x, y]) => `${x} ${y}`).join("L")));
const WN = [...new Set(WD.flatMap((g) => g.flatMap((ln) => ln.map(([x, y]) => `${x},${y}`))))].map((k) => k.split(",").map(Number));

function Word({ c }: { c?: string }) {
  return (
    <svg className={`lg-s${c ? ` ${c}` : ""}`} viewBox="-1 0 63 8" aria-hidden="true">
      {WP.map((d, i) => <path key={i} d={d} pathLength={1} />)}
      {WN.map(([x, y], i) => <rect key={i} x={x - 0.45} y={y - 0.45} width={0.9} height={0.9} />)}
    </svg>
  );
}

export default function Nav() {
  const t = useT();
  const lang = useLang();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [k, setK] = useState("hero");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const links: [string, string][] = [["services", t.nav.services], ["process", t.nav.process], ["work", t.nav.work], ["reviews", t.nav.reviews], ["contact", t.nav.contact]];

  useEffect(() => {
    const th = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(th);
    st.theme = th;
    return sub(() => setK(st.k));
  }, []);

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", esc); };
  }, [open]);

  const flip = () => {
    const n = theme === "dark" ? "light" : "dark";
    setTheme(n);
    st.theme = n;
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem("arc-theme", n); } catch {}
  };

  return (
    <header className="top">
      <a className="logo" href="#home" aria-label="Arcangelo, home">
        <svg className="lg-i" viewBox="0 0 15 13" shapeRendering="crispEdges" aria-hidden="true">
          {PX.map(([x, y], i) => <rect key={i} x={x} y={y} width="1" height="1" />)}
        </svg>
        <span className="lg-w"><Word /><Word c="g1" /><Word c="g2" /></span>
      </a>
      <div className="top-r">
        <nav className="nl" aria-label={t.svcH}>
          {links.map(([id, l]) => <a key={id} href={`#${id}`} className={`chip${k === id ? " on" : ""}`} aria-current={k === id ? "location" : undefined}>{l}</a>)}
        </nav>
        <a className="chip term" href={CONTACT.terminal} target="_blank" rel="noopener"><Ic n="term" /><span>{t.nav.terminal}</span></a>
        <div className="lng" ref={box}>
          <button className="chip lng-b" type="button" aria-expanded={open} aria-haspopup="true" aria-label={`${t.lang}: ${LNAME[lang]}`} onClick={() => setOpen((o) => !o)}>
            <Flag l={lang} />
          </button>
          {open && (
            <ul className="lng-m">
              {LANGS.filter((l) => l !== lang).map((l) => (
                <li key={l}>
                  <button type="button" lang={l} aria-label={LNAME[l]} title={LNAME[l]} onClick={() => { setLang(l); setOpen(false); }}><Flag l={l} /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button className="chip flip" type="button" onClick={flip} aria-label={theme === "dark" ? t.toLight : t.toDark}>
          <svg className="fl-i" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
            {theme === "dark" ? <circle cx="4" cy="4" r="3" fill="none" stroke="currentColor" strokeWidth="1" /> : <><rect x="0" y="0" width="3" height="3" /><rect x="5" y="0" width="3" height="3" /><rect x="0" y="5" width="3" height="3" /><rect x="5" y="5" width="3" height="3" /><rect x="3" y="3" width="2" height="2" /></>}
          </svg>
        </button>
      </div>
    </header>
  );
}
