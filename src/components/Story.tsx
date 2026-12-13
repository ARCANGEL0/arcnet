"use client";
import { useEffect, useRef, useState } from "react";
import Head from "./Head";
import { CHAPTERS } from "@/lib/data";
import { st, sub } from "@/lib/st";

export default function Story() {
  const [ch, setCh] = useState(0);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => sub(() => { if (st.ch >= 0) setCh(st.ch); }), []);

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY;
    st.go(top + ((i + 0.5) / CHAPTERS.length) * (el.offsetHeight - innerHeight));
  };

  return (
    <section ref={ref} id="story" className="story" data-shape="web" data-story="" data-side="r" data-cam="story" data-sect="story" aria-labelledby="story-h">
      <div className="pin">
        <div className="wrap">
          <div className="story-in">
            <Head n="02" t="What I do" s="Services" id="story-h" />
            <div className="story-g">
              <ol className="tabs">
                {CHAPTERS.map((c, i) => (
                  <li key={c.tag} className={i === ch ? "on" : undefined}>
                    <button type="button" onClick={() => jump(i)} aria-current={i === ch ? "step" : undefined}>
                      <span className="dm" aria-hidden="true" />
                      <i>{String(i + 1).padStart(2, "0")}</i>
                      <b>{c.tag}</b>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="story-d">
                {CHAPTERS.map((c, i) => (
                  <div key={c.tag} className={i === ch ? "on" : undefined}>
                    <h3>{c.title}</h3>
                    <p>{c.body}</p>
                    <ul className="chips">{c.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
