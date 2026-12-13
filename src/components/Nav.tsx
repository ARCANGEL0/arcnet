"use client";
import { useEffect, useState } from "react";
import Px from "./Px";
import { CONTACT } from "@/lib/data";
import { st, sub } from "@/lib/st";

const LINKS: [string, string][] = [["services", "Services"], ["work", "Work"], ["reviews", "Reviews"], ["contact", "Contact"]];

export default function Nav() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [sect, setSect] = useState("hero");

  useEffect(() => {
    const t = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(t);
    st.theme = t;
    return sub(() => setSect(st.sect));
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
      <a className="brand" href="#home" aria-label="Henrique Arcangelo, back to top">
        <Px n="halo" />
        <span>Arcangelo</span>
      </a>
      <nav className="links-top" aria-label="Sections">
        {LINKS.map(([id, l]) => <a key={id} href={`#${id}`} className={sect === id ? "on" : undefined} aria-current={sect === id ? "location" : undefined}>{l}</a>)}
      </nav>
      <div className="top-r">
        <a className="term" href={CONTACT.terminal} target="_blank" rel="noopener">
          <Px n="term" /><span>Terminal</span>
        </a>
        <button className="flip" type="button" onClick={flip} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
          <Px n={theme === "dark" ? "moon" : "sun"} />
        </button>
      </div>
    </header>
  );
}
