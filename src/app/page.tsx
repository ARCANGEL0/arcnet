import Bg from "@/components/Bg";
import Drive from "@/components/Drive";
import Hud from "@/components/Hud";
import Nav from "@/components/Nav";
import Rv from "@/components/Rv";
import CopyMail from "@/components/CopyMail";
import { CONTACT, PROJECTS, REVIEWS, SAMPLES, SERVICES, STEPS } from "@/lib/data";

const ext = (u: string) => ({ href: u, target: "_blank", rel: "noopener" });
const NODE = ["Web", "App", "API", "Sec"];
const ini = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default function Home() {
  const revs = REVIEWS.length ? REVIEWS : SAMPLES;
  const sample = !REVIEWS.length;
  const out: [string, string, string][] = [
    ["Telegram", CONTACT.telegramLabel, CONTACT.telegram],
    ["WhatsApp", CONTACT.phone, CONTACT.whatsapp],
    ["GitHub", CONTACT.githubLabel, CONTACT.github],
    ["Terminal", "terminal.arcangelo.net", CONTACT.terminal],
  ];
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Bg />
      <Drive />
      <Rv />
      <Nav />
      <Hud />
      <div className="frame" aria-hidden="true" />
      <main id="main">
        <section className="hero" id="home" data-k="hero" data-b="hero">
          <p className="hero-id"><b>Henrique Arcangelo</b><span className="sm">Web developer / Porto, Portugal</span></p>
          <div className="hero-t">
            <h1><span className="ln">I build the software</span><span className="ln dim">your business runs on.</span></h1>
            <p className="p">Websites, web apps and APIs for companies. I design them, build them and test their security before they go live.</p>
          </div>
          <p className="cue" aria-hidden="true"><span className="sm">Scroll</span><b>▼</b></p>
        </section>

        <section className="svc" id="services" data-k="services">
          <div className="svc-l">
            <span className="ghost" aria-hidden="true">01</span>
            <h2 data-rv="">Services</h2>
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
            <h2 data-rv="">How a project runs</h2>
            <p className="p">You know what is being built, what it costs and when it ships.</p>
          </div>
          <ol className="cards">
            {STEPS.map((s, i) => (
              <li key={s.t} className="card br">
                <div className="card-h"><span className="tag">{String(i + 1).padStart(2, "0")}</span><span className="sm">Step</span></div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="work" id="work" data-k="work" data-b="work" data-hold="">
          <header className="wk-h">
            <span className="ghost" aria-hidden="true">03</span>
            <h2 data-rv="">Selected work</h2>
            <p className="p">Projects I designed and built, from a Tor chat app to a 3D website.</p>
          </header>
          <ul className="gal">
            {PROJECTS.map((p, i) => (
              <li key={p.id} className={`pc br${i === 0 ? " wide" : ""}`}>
                <div className="pc-img">
                  {p.img
                    ? <img src={p.img} alt={`${p.name} screenshot`} loading="lazy" width={1200} height={750} />
                    : <div className="cover" aria-hidden="true"><b>{p.name}</b><span>{p.dom}</span></div>}
                </div>
                <div className="pc-b">
                  <p className="pc-k"><span className="tag">{p.kind}</span><span className="sm">{String(i + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}</span></p>
                  <h3>{p.name}</h3>
                  <p className="p">{p.d}</p>
                  <p className="pc-f">
                    <span className="sm">{p.tags.join(" / ")}</span>
                    <span className="lk">
                      {p.links.map(([l, u]) => <a key={u} className="btn" {...ext(u)}>{l} ↗<span className="sr"> (opens in a new tab)</span></a>)}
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
              <h2 data-rv="">What clients say</h2>
              <p className="rv-n">{sample ? <><span className="tag">Sample</span><span className="sm">Real client quotes go here</span></> : <span className="sm">{revs.length} reviews</span>}</p>
            </header>
            <div className="rv-vp">
              <ul className="rv-tr">
                {revs.map((r, i) => (
                  <li key={i} className="card rc br">
                    <div className="card-h"><span className="stars" aria-hidden="true">{sample ? "☆☆☆☆☆" : "★★★★★"}</span>{sample && <span className="tag">Sample</span>}</div>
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
              <h2 data-rv="">Got an idea?<br /><span className="dim">Let&apos;s build it.</span></h2>
              <p className="p">Send a few lines about what you need and when. I&apos;ll reply with questions or a first estimate.</p>
            </div>
            <div className="c c-o" aria-hidden="true" />
            <div className="c c-m">
              <p className="sm">Email</p>
              <CopyMail />
            </div>
            <div className="c c-go">
              <a className="ready" href={`mailto:${CONTACT.email}?subject=Project%20enquiry`}><b>Start a project</b><small>Ready</small></a>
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
              <li><a href="#services">Services</a></li>
              <li><a href="#process">Process</a></li>
              <li><a href="#work">Work</a></li>
              <li><a href="#reviews">Reviews</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </nav>
          <p className="c sm">© 2026 Henrique Arcangelo</p>
          <p className="c sm">Porto, Portugal</p>
          <p className="c sm"><a href="#home">Back to top ▲</a></p>
        </div>
        <p className="wm" aria-hidden="true"><i /><i /><i /><i />Arcangelo</p>
      </footer>
    </>
  );
}
