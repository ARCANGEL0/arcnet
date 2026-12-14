"use client";
import { useEffect, useRef, useState } from "react";
import { PROJECTS } from "@/lib/data";
import { useT } from "@/lib/lang";

const ext = (u: string) => ({ href: u, target: "_blank", rel: "noopener" });
const pad = (n: number) => String(n).padStart(2, "0");
const nid = (k: number) => String(572104 + k * 1371 + ((k * 37) % 9));

export default function Car() {
  const t = useT();
  const tr = useRef<HTMLUListElement>(null);
  const [i, setI] = useState(0);
  const [pr, setPr] = useState(0);
  const n = PROJECTS.length;
  const lab = (k: string) => k === "gh" ? "GitHub" : k === "pypi" ? "PyPI" : t.lk[k as "site" | "api" | "term"];

  useEffect(() => {
    const el = tr.current;
    if (!el) return;
    const on = () => {
      const max = Math.max(1, el.scrollWidth - el.clientWidth);
      const p = el.scrollLeft / max;
      setPr(p);
      const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1;
      setI(Math.min(n - 1, Math.round(el.scrollLeft / (w + 14))));
    };
    on();
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, [n]);

  const bh = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;
  const go = (d: number) => {
    const el = tr.current;
    if (!el) return;
    const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 300;
    el.scrollBy({ left: d * (w + 14), behavior: bh() });
  };
  const to = (k: number) => {
    const el = tr.current;
    const c = el?.children[k] as HTMLElement | undefined;
    if (el && c) el.scrollTo({ left: c.offsetLeft - el.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: bh() });
  };

  return (
    <div className="car">
      <div className="car-c">
        <p className="car-n"><b>{pad(i + 1)}</b><span>/ {pad(n)}</span></p>
        <ol className="car-w" aria-hidden="true" style={{ "--p": pr } as React.CSSProperties}>
          {PROJECTS.map((p, k) => (
            <li key={p.id} className={k === i ? "on" : k < i ? "ok" : ""}>
              <button type="button" tabIndex={-1} onClick={() => to(k)}><i /><span>{nid(k)}</span></button>
            </li>
          ))}
        </ol>
        <button type="button" className="chip" onClick={() => go(-1)} disabled={pr <= 0.001} aria-label={t.prev}>◀</button>
        <button type="button" className="chip" onClick={() => go(1)} disabled={pr >= 0.999} aria-label={t.next}>▶</button>
      </div>
      <ul className="car-t" ref={tr} tabIndex={0} aria-label={t.workH}>
        {PROJECTS.map((p, k) => (
          <li key={p.id} className={`pc br${k === i ? " on" : ""}`}>
            <div className="pc-img">
              <span className="pc-x" aria-hidden="true">[{120 + k * 64},{880 - k * 37}]</span>
              {p.img
                ? <img src={p.img} alt={`${p.name} ${t.shot}`} loading="lazy" width={1200} height={750} />
                : <div className="cover" aria-hidden="true"><b>{p.name}</b><span>{p.dom}</span></div>}
            </div>
            <div className="pc-b">
              <p className="pc-k"><span className="tag">{t.proj[p.id].kind}</span><span className="sm">{pad(k + 1)}</span></p>
              <h3>{p.name}</h3>
              <p className="p">{t.proj[p.id].d}</p>
              <p className="pc-f">
                <span className="sm">{p.tags.join(" / ")}</span>
                <span className="lk">
                  {p.links.map(([l, u]) => <a key={u} className="btn" {...ext(u)}>{lab(l)} ↗<span className="sr"> {t.newTab}</span></a>)}
                </span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
