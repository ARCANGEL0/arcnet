"use client";
import { useEffect, useState } from "react";
import Px from "./Px";
import { st, sub } from "@/lib/st";

const LINKS: [string, string][] = [["home", "Home"], ["story", "What I do"], ["work", "Projects"], ["xp", "Experience"], ["certs", "Credentials"], ["contact", "Contact"]];

export default function Nav() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [sect, setSect] = useState("home");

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
    <>
      <header className="top">
        <a className="brand" href="#home" aria-label="Henrique Arcangelo, back to top">
          <Px n="halo" />
          <span>arcangelo<em>/ portfolio</em></span>
        </a>
        <div className="top-r">
          <a className="cta" href="#contact">Contact me</a>
          <button className="flip" type="button" onClick={flip} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
            <Px n={theme === "dark" ? "moon" : "sun"} />
          </button>
        </div>
      </header>
      <nav className="side" aria-label="Sections">
        <span className="side-h">[Index]</span>
        {LINKS.map(([id, label], i) => (
          <a key={id} href={`#${id}`} className={sect === id ? "on" : undefined}>
            <i>{String(i).padStart(2, "0")}</i>{label}
          </a>
        ))}
      </nav>
    </>
  );
}
