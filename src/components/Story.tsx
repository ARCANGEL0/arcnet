"use client";
import { useEffect, useState } from "react";
import { CHAPTERS } from "@/lib/data";
import { st, sub } from "@/lib/st";

export default function Story() {
  const [ch, setCh] = useState(0);
  useEffect(() => sub(() => { if (st.ch >= 0) setCh(st.ch); }), []);

  return (
    <section id="story" className="story" data-shape="web" data-story="" data-side="r" data-cam="story" data-sect="story">
      <div className="pin">
        <div className="wrap">
          <div className="story-l">
            <p className="eyebrow">What I do</p>
            <ol className="chaps">
              {CHAPTERS.map((c, i) => (
                <li key={c.tag} className={i === ch ? "on" : i < ch ? "past" : undefined}>
                  <div className="chap-h"><i>{String(i + 1).padStart(2, "0")}</i><span>{c.tag}</span></div>
                  <div className="chap-b">
                    <h2>{c.title}</h2>
                    <p>{c.body}</p>
                    <ul className="chips">{c.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
