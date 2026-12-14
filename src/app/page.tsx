"use client";
import Bg from "@/components/Bg";
import Drive from "@/components/Drive";
import Hud from "@/components/Hud";
import Nav from "@/components/Nav";
import Rv from "@/components/Rv";
import Helix from "@/components/Helix";
import Car from "@/components/Car";
import CopyMail from "@/components/CopyMail";
import { CONTACT, REVIEWS, SERVICES } from "@/lib/data";
import { useT } from "@/lib/lang";

const ext = (u: string) => ({ href: u, target: "_blank", rel: "noopener" });
const ini = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default function Home() {
  const t = useT();
  const revs = (REVIEWS.length ? REVIEWS : t.samp.map((q) => ({ q, who: t.who, role: t.wrole }))).slice(0, 5);
  const sample = !REVIEWS.length;
  const lab = (k: string) => k === "gh" ? "GitHub" : k === "pypi" ? "PyPI" : t.lk[k as "site" | "api" | "term"];
  const out: [string, string, string][] = [
    ["Telegram", CONTACT.telegramLabel, CONTACT.telegram],
    ["WhatsApp", CONTACT.phone, CONTACT.whatsapp],
    ["GitHub", CONTACT.githubLabel, CONTACT.github],
    ["Ko-fi", "ko-fi.com/henryarcangelo", "https://ko-fi.com/henryarcangelo"],
    ["Hack The Box", "app.hackthebox.com/users/126962", "https://app.hackthebox.com/users/126962"],
  ];
  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <Bg />
      <Drive />
      <Rv />
      <Nav />
      <Hud />
      <div className="frame" aria-hidden="true" />
      <main id="main">
        <section className="hero" id="home" data-k="hero" data-b="hero">
          <div className="hero-t">
            <p className="sm kick">{t.role}</p>
            <h1><span className="ln">{t.h1a}</span><span className="ln dim">{t.h1b}</span></h1>
            <p className="p">{t.lead}</p>
          </div>
          <p className="cue" aria-hidden="true"><span className="sm">{t.scroll}</span><b>▼</b></p>
        </section>

        <section className="svc" id="services" data-k="services">
          <div className="sv-st">
            <header className="sv-h">
              <span className="ghost" aria-hidden="true">01</span>
              <h2 data-rv="">{t.svcH}</h2>
              <p className="p">{t.svcSub}</p>
            </header>
            <Helix />
          </div>
          {SERVICES.map((s, i) => (
            <article className="sv-b" key={s.id} id={`s-${s.id}`} data-b={s.code}>
              <div className="sv-t">
                <p className="sm">{t.stage} {i + 1}</p>
                <h3>{t.svc[i].t}</h3>
                <p className="p">{t.svc[i].d}</p>
                <ul className="dia">{t.svc[i].it.map((g) => <li key={g.t}><b>{g.t}</b> {g.d}</li>)}</ul>
                <p className="sm">{t.stack}: {s.stack}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="steps" id="process" data-k="process" data-b="steps">
          <div className="steps-h">
            <span className="ghost" aria-hidden="true">02</span>
            <h2 data-rv="">{t.stepsH}</h2>
            <p className="p">{t.stepsSub}</p>
          </div>
          <ol className="cards">
            {t.steps.map((s, i) => (
              <li key={i} className="card br">
                <div className="card-h"><span className="tag">{String(i + 1).padStart(2, "0")}</span><span className="sm">{t.step}</span></div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="work" id="work" data-k="work" data-b="work">
          <header className="wk-h">
            <span className="ghost" aria-hidden="true">03</span>
            <h2 data-rv="">{t.workH}</h2>
            <p className="p">{t.workSub}</p>
          </header>
          <Car />
        </section>

        <section className="rv" id="reviews" data-k="reviews" data-b="revs">
          <header className="rv-h">
            <span className="ghost" aria-hidden="true">04</span>
            <h2 data-rv="">{t.revH}</h2>
            <p className="rv-n">{sample ? <><span className="tag">{t.sample}</span><span className="sm">{t.sampleNote}</span></> : <span className="sm">{revs.length} {t.revN}</span>}</p>
          </header>
          <div className="rq">
            <ul className="rq-t">
              {[...revs, ...revs].map((r, i) => (
                <li key={i} className="rc" aria-hidden={i >= revs.length || undefined}>
                  <div className="card-h"><span className="stars" aria-hidden="true">{sample ? "☆☆☆☆☆" : "★★★★★"}</span><span className="sm">{String((i % revs.length) + 1).padStart(2, "0")} / {String(revs.length).padStart(2, "0")}</span></div>
                  <blockquote><p>{r.q}</p></blockquote>
                  <div className="who">
                    <span className="av" aria-hidden="true">{ini(r.who)}</span>
                    <p><b>{r.who}</b><span className="sm">{r.role}</span></p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="end" id="contact" data-k="contact" data-b="contact">
          <div className="eg">
            <div className="c c-h">
              <span className="ghost" aria-hidden="true">05</span>
              <h2 data-rv="">{t.ctaA}<br /><span className="dim">{t.ctaB}</span></h2>
              <p className="p">{t.ctaP}</p>
            </div>
            <div className="c c-o" aria-hidden="true" />
            <div className="c c-m">
              <p className="sm">{t.email}</p>
              <CopyMail />
            </div>
            {out.map(([l, v, u]) => (
              <a key={l} className="c c-l" {...ext(u)}>
                <span className="sm">{l}</span>
                <b>{v}</b>
                <i aria-hidden="true">↗</i>
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="ft" id="foot">
        <div className="eg ft-g">
          <nav className="c" aria-label="Footer">
            <ul>
              <li><a href="#services">{t.nav.services}</a></li>
              <li><a href="#process">{t.nav.process}</a></li>
              <li><a href="#work">{t.nav.work}</a></li>
              <li><a href="#reviews">{t.nav.reviews}</a></li>
              <li><a href="#contact">{t.nav.contact}</a></li>
            </ul>
          </nav>
          <p className="c sm">© 2026 Henrique Arcangelo</p>
          <p className="c sm"><a href="#home">{t.top} ▲</a></p>
        </div>
        <p className="wm" aria-hidden="true"><i /><i /><i /><i />Arcangelo</p>
      </footer>
    </>
  );
}
