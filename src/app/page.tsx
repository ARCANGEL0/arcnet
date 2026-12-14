import Bg from "@/components/Bg";
import Drive from "@/components/Drive";
import Hud from "@/components/Hud";
import Nav from "@/components/Nav";
import CopyMail from "@/components/CopyMail";
import { CONTACT, PROJECTS, REVIEWS, SAMPLES, SERVICES, STEPS } from "@/lib/data";

const ext = (u: string) => ({ href: u, target: "_blank", rel: "noopener" });
const NODE = ["Web", "App", "API", "Sec"];

export default function Home() {
  const revs = REVIEWS.length ? REVIEWS : SAMPLES;
  const sample = !REVIEWS.length;
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Bg />
      <Drive />
      <Nav />
      <Hud />
      <div className="frame" aria-hidden="true" />
      <main id="main">
        <section className="hero" id="home" data-k="hero" data-b="hero">
          <span className="ghost" aria-hidden="true">00</span>
          <div className="hero-t">
            <p className="sm">Porto, Portugal / 41.16° N 8.63° W</p>
            <h1>I build websites, apps and APIs for companies.</h1>
            <p className="p">One developer from the first design to launch day, with a security test before anything goes live.</p>
          </div>
          <p className="cue" aria-hidden="true"><span className="sm">Scroll to begin</span><b>▼</b></p>
        </section>

        <section className="svc" id="services" data-k="services">
          <div className="svc-l">
            <span className="ghost" aria-hidden="true">01</span>
            <h2>Services</h2>
            <ol className="map">
              {SERVICES.map((s, i) => <li key={s.id} data-i={s.code} style={{ marginLeft: i % 2 ? 70 : 0 }}><em>1-{i + 1} {NODE[i]}</em><span className="sr">{s.t}</span></li>)}
            </ol>
          </div>
          <div className="svc-r">
            {SERVICES.map((s, i) => (
              <article className="beat" key={s.id} data-b={s.code}>
                <div className="stage">
                  <p className="sm">Stage 1-{i + 1}</p>
                  <h3>{s.t}</h3>
                  <p className="sm stk">( Stack: {s.stack.replaceAll(", ", " / ")} )</p>
                  <p className="p">{s.d}</p>
                  <hr />
                  <p className="sm">What you get</p>
                  <ul className="dia">{s.get.map((g) => <li key={g}>{g}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="steps" id="process" data-k="process" data-b="steps">
          <div className="steps-h">
            <span className="ghost" aria-hidden="true">02</span>
            <h2>How a project runs</h2>
            <p className="p">You know what is being built, what it costs and when it ships.</p>
          </div>
          <ol className="cards">
            {STEPS.map((s, i) => (
              <li key={s.t} className="card">
                <div className="card-h"><span className="tag">{String(i + 1).padStart(2, "0")}</span><span className="sm">Step</span></div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="work" id="work" data-k="work">
          {PROJECTS.map((p, i) => (
            <article className="beat pj" key={p.id} data-b={p.code}>
              <div className="pj-l">
                <span className="ghost" aria-hidden="true">03</span>
                <h2>Selected work</h2>
                <p className="sm">{String(i + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}</p>
              </div>
              <div className="stage">
                <p className="pj-k"><span className="tag">{p.kind}</span></p>
                <h3 className="big">{p.name}</h3>
                <p className="p">{p.d}</p>
                <hr />
                <ul className="boxes">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                <p className="lk">
                  {p.links.map(([l, u], j) => <a key={u} className={j ? "btn" : "ready"} {...ext(u)}><b>{l}</b>{!j && <small>Open</small>}<span className="sr"> (opens in a new tab)</span></a>)}
                </p>
              </div>
            </article>
          ))}
        </section>

        <section className="rv" id="reviews" data-k="reviews" data-b="revs" data-hold="">
          <div className="rv-pin">
            <header className="rv-h">
              <span className="ghost" aria-hidden="true">04</span>
              <h2>What clients say</h2>
              <p className="rv-n">{sample ? <><span className="tag">Sample</span><span className="sm">Real client quotes go here</span></> : <span className="sm">{revs.length} reviews</span>}</p>
            </header>
            <div className="rv-vp">
              <ul className="rv-tr">
                {revs.map((r, i) => (
                  <li key={i} className="card rc">
                    <div className="card-h"><span className="sm">Client {String(i + 1).padStart(2, "0")}</span>{sample && <span className="tag">Sample</span>}</div>
                    <blockquote><p>{r.q}</p></blockquote>
                    <hr />
                    <p className="who"><b>{r.who}</b><span className="sm">{r.role}</span></p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="ct" id="contact" data-k="contact" data-b="contact">
          <div className="ct-l">
            <span className="ghost" aria-hidden="true">05</span>
            <p className="sm">Stage complete</p>
            <h2 className="big">Start a project</h2>
            <p className="p">Send a few lines about what you need and when you need it. I&apos;ll reply with questions or a first estimate.</p>
            <CopyMail />
            <ul className="dia soc">
              <li><a {...ext(CONTACT.telegram)}>Telegram / {CONTACT.telegramLabel}</a></li>
              <li><a {...ext(CONTACT.whatsapp)}>WhatsApp / {CONTACT.phone}</a></li>
              <li><a {...ext(CONTACT.github)}>GitHub / {CONTACT.githubLabel}</a></li>
            </ul>
          </div>
          <a className="ready ct-go" href={`mailto:${CONTACT.email}?subject=Project%20enquiry`}><b>Start a project</b><small>Ready</small></a>
        </section>
      </main>

      <footer className="ft" id="foot">
        <div className="ft-g">
          <p className="wm">Henrique Arcangelo<small>Web developer in Porto, Portugal</small></p>
          <nav aria-label="Footer">
            <p className="sm">Sections</p>
            <ul>
              <li><a href="#services">Services</a></li>
              <li><a href="#process">Process</a></li>
              <li><a href="#work">Work</a></li>
              <li><a href="#reviews">Reviews</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </nav>
          <div>
            <p className="sm">Elsewhere</p>
            <ul>
              <li><a href={`mailto:${CONTACT.email}`}>Email</a></li>
              <li><a {...ext(CONTACT.telegram)}>Telegram</a></li>
              <li><a {...ext(CONTACT.whatsapp)}>WhatsApp</a></li>
              <li><a {...ext(CONTACT.github)}>GitHub</a></li>
              <li><a {...ext(CONTACT.terminal)}>Terminal</a></li>
            </ul>
          </div>
        </div>
        <div className="ft-l">
          <span>© 2026 Henrique Arcangelo</span>
          <a href="#home">Back to top ▲</a>
        </div>
      </footer>
    </>
  );
}
