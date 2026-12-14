"use client";
import { useEffect, useState } from "react";
import Ic from "./Ic";
import { CONTACT } from "@/lib/data";
import { st, sub } from "@/lib/st";

export default function Nav() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [k, setK] = useState("hero");
  const links: [string, string][] = [["services", "Services"], ["process", "Process"], ["work", "Work"], ["reviews", "Reviews"], ["contact", "Contact"]];

  useEffect(() => {
    const t = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(t);
    st.theme = t;
    return sub(() => setK(st.k));
  }, []);

  const flip = () => {
    const n = theme === "dark" ? "light" : "dark";
    setTheme(n);
    st.theme = n;
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem("arc-theme", n); } catch {}
  };

  return (
    <header className="top">
      <a className="brand" href="#home">Henrique Arcangelo<small>Web developer / Porto</small></a>
      <div className="top-r">
        <nav className="nl" aria-label="Sections">
          {links.map(([id, l]) => <a key={id} href={`#${id}`} className={`chip${k === id ? " on" : ""}`} aria-current={k === id ? "location" : undefined}>{l}</a>)}
        </nav>
        <a className="chip term" href={CONTACT.terminal} target="_blank" rel="noopener"><Ic n="term" /><span>Terminal</span></a>
        <button className="chip flip" type="button" onClick={flip} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
          <Ic n={theme === "dark" ? "moon" : "sun"} />
        </button>
      </div>
    </header>
  );
}
