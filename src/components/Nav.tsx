"use client";
import { useEffect, useRef, useState } from "react";
import Ic from "./Ic";
import Flag from "./Flag";
import { CONTACT } from "@/lib/data";
import { st, sub } from "@/lib/st";
import { LANGS, LNAME } from "@/lib/i18n";
import { setLang, useLang, useT } from "@/lib/lang";

const PX: [number, number][] = [
  "...XXXXX...",
  "..X.....X..",
  "...XXXXX...",
  ".....X.....",
  "X...XXX...X",
  "XX.XXXXX.XX",
  "XXXXXXXXXXX",
  ".XXX.X.XXX.",
  "..X..X..X..",
].flatMap((r, y) => r.split("").flatMap((c, x) => (c === "X" ? [[x, y] as [number, number]] : [])));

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
      <a className="logo" href="#home" aria-label="Arcangelo">
        <svg className="lg-i" viewBox="0 0 11 9" shapeRendering="crispEdges" aria-hidden="true">
          {PX.map(([x, y], i) => <rect key={i} x={x} y={y} width="1" height="1" />)}
        </svg>
        <span className="lg-t" data-t="ARCANGELO">ARCANGELO</span>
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
