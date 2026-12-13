import Bg from "@/components/Bg";
import CopyMail from "@/components/CopyMail";
import Drive from "@/components/Drive";
import Hud from "@/components/Hud";
import Loader from "@/components/Loader";
import Nav from "@/components/Nav";
import Px from "@/components/Px";
import Sh from "@/components/Sh";
import Toast from "@/components/Toast";
import { CONTACT, PROJECTS, REVIEWS, SERVICES, STACK } from "@/lib/data";

const nn = (i: number) => String(i).padStart(2, "0");

const ASK = [
  "What did we build together, and what problem did it solve?",
  "How did working together feel from week to week?",
  "What changed for you after launch?",
  "Would you hire me again, and for what?",
  "What surprised you about the process?",
  "One sentence you would tell a friend about working with me.",
];

export default function Home() {
  return (
    <>
      <a className="skip" href="#services">Skip to content</a>
      <Loader />
      <Bg />
      <Drive />
      <Hud />
      <Nav />
      <Toast />

      <main>
        <section id="home" className="hero" data-k="hero">
          <div className="wrap">
            <div className="hero-t">
              <p className="tag"><span>ARC</span>Developer in Porto, Portugal</p>
              <h1>Henrique<br />Arcangelo</h1>
              <p className="lede">I design and build web apps, mobile apps and AI agents, and make sure they hold up when someone tries to break in.</p>
            </div>
          </div>
          <div className="call" aria-hidden="true">
            <span className="c-a">Full-stack</span>
            <span className="c-b">AI agents</span>
            <span className="c-c">Security</span>
          </div>
          <div className="cue" aria-hidden="true"><i /><span>Scroll</span></div>
        </section>

        <section id="services" className="sec" data-k="services" aria-labelledby="services-h">
          <div className="wrap svc-g">
            <div className="svc-l">
              <Sh n="01" tag="Services" t="What I can build for you" id="services-h" />
              <p className="lede">From the first sketch to the security review, one person who understands the whole stack.</p>
            </div>
            <ul className="svc">
              {SERVICES.map((s, i) => (
                <li key={s.t} className="card">
                  <div className="card-h"><span className="ico"><Px n={s.ic} /></span><span className="idx">S-{nn(i + 1)}</span></div>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                  <ul className="chips">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                </li>
              ))}
            </ul>
          </div>
          <div className="marq" aria-label="Tools I use">
            <div className="marq-in">
              {[0, 1].map((r) => (
                <ul key={r} aria-hidden={r === 1 ? "true" : undefined}>
                  {STACK.map((s) => <li key={s}>{s}</li>)}
                </ul>
              ))}
            </div>
          </div>
        </section>

        <section id="work" className="sec" data-k="work" aria-labelledby="work-h">
          <div className="wrap">
            <Sh n="02" tag="Work" t="Things I’ve built" id="work-h" />
            <div className="work">
              {PROJECTS.map((p, i) => (
                <article key={p.id} className={`card pc${p.wide ? " wide" : ""}`} aria-labelledby={`${p.id}-h`}>
                  <div className="pc-art" aria-hidden="true">
                    <Px n={p.ic} />
                    <span className="pc-id">P-{nn(i + 1)}</span>
                    <span className="pc-k">{p.kind}</span>
                  </div>
                  <div className="pc-b">
                    <h3 id={`${p.id}-h`}>{p.name}</h3>
                    <p className="pc-l">{p.line}</p>
                    <p>{p.body}</p>
                    <ul className="chips">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                    <div className="btns">
                      {p.links.map(([l, h], j) => <a key={h} className={`btn${j === 0 ? " pri" : ""}`} href={h} target="_blank" rel="noopener"><Px n={j === 0 ? "arrow" : "box"} />{l}</a>)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="reviews" className="sec" data-k="reviews" aria-labelledby="reviews-h">
          <div className="wrap rev-g">
            <div className="rev-l">
              <Sh n="03" tag="Reviews" t="What clients say" id="reviews-h" />
              {REVIEWS.length === 0 && <p className="lede">Client reviews are on their way. These cards show where each one will go.</p>}
            </div>
            <ul className="revs">
              {REVIEWS.length > 0
                ? REVIEWS.map((r) => (
                  <li key={r.who} className="card rv">
                    <Px n="quote" />
                    <blockquote>{r.q}</blockquote>
                    <div className="rv-w"><span className="av" aria-hidden="true">{r.who.slice(0, 1)}</span><div><b>{r.who}</b><span>{r.role}</span></div></div>
                  </li>
                ))
                : ASK.map((q, i) => (
                  <li key={q} className="card rv tbd">
                    <span className="tbd-tag">Awaiting review</span>
                    <Px n="quote" />
                    <p className="rv-q">{q}</p>
                    <div className="rv-w"><span className="av" aria-hidden="true">{nn(i + 1)}</span><div><b>Client name</b><span>Role, company</span></div></div>
                  </li>
                ))}
            </ul>
          </div>
        </section>

        <section id="contact" className="sec contact" data-k="contact" aria-labelledby="contact-h">
          <div className="wrap">
            <div className="cta">
              <Sh n="04" tag="Contact" t="Have something in mind?" id="contact-h" />
              <p className="lede">Tell me what you’re making and when you need it. Email reaches me directly.</p>
              <CopyMail />
              <ul className="links">
                <li><a href={CONTACT.telegram}><Px n="send" /><b>Telegram</b><span>{CONTACT.telegramLabel}</span></a></li>
                <li><a href={CONTACT.whatsapp}><Px n="call" /><b>WhatsApp</b><span>{CONTACT.phone}</span></a></li>
                <li><a href={CONTACT.github}><Px n="code" /><b>GitHub</b><span>{CONTACT.githubLabel}</span></a></li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer id="foot" className="foot">
        <div className="wrap">
          <div className="foot-top">
            <div className="foot-b">
              <a className="brand" href="#home"><Px n="halo" /><span>Arcangelo</span></a>
              <p>Web apps, mobile apps, AI agents and security testing. Based in Porto, Portugal.</p>
              <a className="foot-mail" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </div>
            <nav className="foot-c" aria-label="Pages">
              <h3>Pages</h3>
              <a href="#services">Services</a><a href="#work">Work</a><a href="#reviews">Reviews</a><a href="#contact">Contact</a>
            </nav>
            <nav className="foot-c" aria-label="Projects">
              <h3>Projects</h3>
              {PROJECTS.map((p) => <a key={p.id} href={p.links[0][1]} target="_blank" rel="noopener">{p.name}</a>)}
            </nav>
            <nav className="foot-c" aria-label="Elsewhere">
              <h3>Elsewhere</h3>
              <a href={CONTACT.github}>GitHub</a><a href={CONTACT.telegram}>Telegram</a><a href={CONTACT.whatsapp}>WhatsApp</a><a href={CONTACT.terminal} target="_blank" rel="noopener">Terminal</a>
            </nav>
          </div>
          <p className="foot-w" aria-hidden="true">ARCANGELO</p>
          <div className="foot-bot">
            <span>© 2026 Henrique Arcangelo</span>
            <span>Built with Next.js and three.js</span>
            <a href="#home">Back to top</a>
          </div>
        </div>
      </footer>
    </>
  );
}
