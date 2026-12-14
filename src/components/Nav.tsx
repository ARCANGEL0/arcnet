"use client";
import { useEffect, useRef, useState } from "react";
import Ic from "./Ic";
import Flag from "./Flag";
import { CONTACT } from "@/lib/data";
import { st, sub } from "@/lib/st";
import { LANGS, LNAME } from "@/lib/i18n";
import { setLang, useLang, useT } from "@/lib/lang";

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
          <Ic n={theme === "dark" ? "moon" : "sun"} />
        </button>
      </div>
    </header>
  );
}
