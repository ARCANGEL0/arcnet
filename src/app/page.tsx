"use client";
import Bg from "@/components/Bg";
import Drive from "@/components/Drive";
import Hud from "@/components/Hud";
import Nav from "@/components/Nav";
import Rv from "@/components/Rv";
import Board from "@/components/Board";
import CopyMail from "@/components/CopyMail";
import { CONTACT, PROJECTS, REVIEWS, SERVICES } from "@/lib/data";
import { useT } from "@/lib/lang";

const ext = (u: string) => ({ href: u, target: "_blank", rel: "noopener" });
const ini = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default function Home() {
  const t = useT();
  const revs = REVIEWS.length ? REVIEWS : t.samp.map((q) => ({ q, who: t.who, role: t.wrole }));
  const sample = !REVIEWS.length;
  const lab = (k: string) => k === "gh" ? "GitHub" : k === "pypi" ? "PyPI" : t.lk[k as "site" | "api" | "term"];
  const out: [string, string, string][] = [
    ["Telegram", CONTACT.telegramLabel, CONTACT.telegram],
    ["WhatsApp", CONTACT.phone, CONTACT.whatsapp],
    ["GitHub", CONTACT.githubLabel, CONTACT.github],
    [t.nav.terminal, "terminal.arcangelo.net", CONTACT.terminal],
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
          <p className="hero-id"><b>Henrique Arcangelo</b><span className="sm">{t.role}</span></p>
          <div className="hero-t">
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
            <Board />
          </div>
          {SERVICES.map((s, i) => (
            <article className="sv-b" key={s.id} id={`s-${s.id}`} data-b={s.code}>
              <div className="sv-t">
                <p className="sm">{t.stage} {i + 1}</p>
                <h3>{t.svc[i].t}</h3>
                <p className="p">{t.svc[i].d}</p>
                <ul className="dia">{t.svc[i].get.map((g) => <li key={g}>{g}</li>)}</ul>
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

        <section className="work" id="work" data-k="work" data-b="work" data-hold="">
          <header className="wk-h">
            <span className="ghost" aria-hidden="true">03</span>
            <h2 data-rv="">{t.workH}</h2>
            <p className="p">{t.workSub}</p>
          </header>
          <ul className="gal">
            {PROJECTS.map((p, i) => (
              <li key={p.id} className={`pc br${i === 0 || i === PROJECTS.length - 1 ? " wide" : ""}`}>
                <div className="pc-img">
                  {p.img
                    ? <img src={p.img} alt={`${p.name} ${t.shot}`} loading="lazy" width={1200} height={750} />
                    : <div className="cover" aria-hidden="true"><b>{p.name}</b><span>{p.dom}</span></div>}
                </div>
                <div className="pc-b">
                  <p className="pc-k"><span className="tag">{t.proj[p.id].kind}</span><span className="sm">{String(i + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}</span></p>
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
        </section>

        <section className="rv" id="reviews" data-k="reviews" data-b="revs" data-hold="">
          <div className="rv-pin">
            <header className="rv-h">
              <span className="ghost" aria-hidden="true">04</span>
              <h2 data-rv="">{t.revH}</h2>
              <p className="rv-n">{sample ? <><span className="tag">{t.sample}</span><span className="sm">{t.sampleNote}</span></> : <span className="sm">{revs.length} {t.revN}</span>}</p>
            </header>
            <div className="rv-vp">
              <ul className="rv-tr">
                {revs.map((r, i) => (
                  <li key={i} className="card rc br">
                    <div className="card-h"><span className="stars" aria-hidden="true">{sample ? "☆☆☆☆☆" : "★★★★★"}</span>{sample && <span className="tag">{t.sample}</span>}</div>
                    <blockquote><p>{r.q}</p></blockquote>
                    <div className="who">
                      <span className="av" aria-hidden="true">{ini(r.who)}</span>
                      <p><b>{r.who}</b><span className="sm">{r.role}</span></p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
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
            <div className="c c-go">
              <a className="ready" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(t.subj)}`}><b>{t.start}</b><small>{t.ready}</small></a>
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
          <p className="c sm">{t.place}</p>
          <p className="c sm"><a href="#home">{t.top} ▲</a></p>
        </div>
        <p className="wm" aria-hidden="true"><i /><i /><i /><i />Arcangelo</p>
      </footer>
    </>
  );
}
