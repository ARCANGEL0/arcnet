"use client";
import { useEffect, useRef, useState } from "react";
import Ic from "./Ic";
import Flag from "./Flag";
import { CONTACT } from "@/lib/data";
import { st, sub } from "@/lib/st";
import { LANGS, LNAME } from "@/lib/i18n";
import { setLang, useLang, useT } from "@/lib/lang";

const PX: [number, number][] = [
  "......XXXXX......",
  "....XX.....XX....",
  "......XXXXX......",
  "........X........",
  "X.......X.......X",
  "XX.....XXX.....XX",
  "XXX..XXXXXXX..XXX",
  ".XXX...XXX...XXX.",
  "X.XXX..XXX..XXX.X",
  ".X.XXX.XXX.XXX.X.",
  "..X.XX.XXX.XX.X..",
  "....X..XXX..X....",
  ".......XXX.......",
  ".......XXX.......",
  "........X........",
].flatMap((r, y) => r.split("").flatMap((c, x) => (c === "X" ? [[x, y] as [number, number]] : [])));

const W = <><i className="lv">V</i>RCANGELO</>;

export default function Nav() {
  const t = useT();
  const lang = useLang();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [k, setK] = useState("hero");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const lg = useRef<HTMLAnchorElement>(null);
  const links: [string, string][] = [["services", t.nav.services], ["process", t.nav.process], ["work", t.nav.work], ["reviews", t.nav.reviews], ["contact", t.nav.contact]];

  useEffect(() => {
    const th = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(th);
    st.theme = th;
    return sub(() => setK(st.k));
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let a = 0, b = 0;
    const go = () => {
      a = window.setTimeout(() => {
        lg.current?.classList.add("gz");
        b = window.setTimeout(() => { lg.current?.classList.remove("gz"); go(); }, 160 + Math.random() * 260);
      }, 2600 + Math.random() * 5200);
    };
    go();
    return () => { clearTimeout(a); clearTimeout(b); };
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
      <a className="logo" ref={lg} href="#home" aria-label="Arcangelo, home">
        <svg className="lg-i" viewBox="0 0 17 15" shapeRendering="crispEdges" aria-hidden="true">
          {PX.map(([x, y], i) => <rect key={i} x={x} y={y} width="1" height="1" />)}
        </svg>
        <span className="lg-w" aria-hidden="true"><span className="lg-t">{W}</span><span className="lg-t g1">{W}</span><span className="lg-t g2">{W}</span><span className="lg-t g3">{W}</span><b className="lg-b" /></span>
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
