import Bg from "@/components/Bg";
import Drive from "@/components/Drive";
import Hud from "@/components/Hud";
import Nav from "@/components/Nav";
import Ic from "@/components/Ic";
import Graph from "@/components/Graph";
import Art from "@/components/Art";
import CopyMail from "@/components/CopyMail";
import { CONTACT, PROJECTS, REVIEWS, SERVICES } from "@/lib/data";

const CODE = "const started = Date.now();   await gateway.route(req);   const plan = await agent.run({ tools });   audit.report(findings);   deploy(\"production\");   ";

const lattice = () => {
  const out: string[] = [];
  for (let k = 0; k < 24; k++) {
    const a = -84 + k * 7.3;
    out.push(`<ellipse cx="200" cy="100" rx="150" ry="26" transform="rotate(${a.toFixed(1)} 200 100)"/>`);
  }
  return out.join("");
};

const SOCIAL: [string, string, string, string][] = [
  ["send", "Telegram", CONTACT.telegram, CONTACT.telegramLabel],
  ["call", "WhatsApp", CONTACT.whatsapp, CONTACT.phone],
  ["code", "GitHub", CONTACT.github, CONTACT.githubLabel],
];

const ext = { target: "_blank", rel: "noopener" };

export default function Home() {
  const revs = REVIEWS.length > 0;
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Bg />
      <Drive />
      <Hud />
      <Nav revs={revs} />

      <main id="main">
        <section id="home" className="hero" data-k="hero" aria-labelledby="h-name">
          <div className="poster" aria-hidden="true">
            <div className="xg" />
            <p className="big big-a"><span>ARCANGELO</span></p>
            <div className="strip s1"><div className="strip-in"><code>{CODE}{CODE}</code></div></div>
            <div className="strip s2"><div className="strip-in"><svg viewBox="0 0 400 200" className="lat" dangerouslySetInnerHTML={{ __html: lattice() }} /><span className="a-note">cycle diagram, 4 stages</span></div></div>
            <div className="strip s3"><div className="strip-in chips">{["Interface", "API", "Agent", "Audit", "Release", "Interface", "API", "Agent", "Audit", "Release"].map((c, i) => <span key={i}>{c}</span>)}</div></div>
            <svg className="cons" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
              <circle cx="1040" cy="430" r="330" className="c-d" />
              <circle cx="1040" cy="430" r="190" className="c-h" />
              <path className="c-h" d="M0 430 H1440 M1040 0 V900 M560 900 L1440 120" />
              <path className="c-x" d="M1034 430h12M1040 424v12M594 180h12M600 174v12M1294 760h12M1300 754v12" />
              <text x="1056" y="420" className="c-t">41.16° N, 8.63° W</text>
              <text x="612" y="172" className="c-t">fig. 00</text>
            </svg>
          </div>
          <div className="wrap hero-t">
            <p className="vt">Software developer in Porto, Portugal</p>
            <h1 id="h-name" className="h1"><span className="ln"><span>Henrique</span></span><span className="ln"><span>Arcangelo</span></span></h1>
            <p className="lede hero-l">I build web and mobile applications, APIs and AI agents, and I test them for security issues before they go live.</p>
            <div className="hnode" aria-hidden="true">
              <i className="hd hr" />
              <div className="nd-h"><b>Henrique Arcangelo</b><span className="nd-c"><Ic n="code" />Developer</span></div>
              <div className="nd-f"><span>Based in</span><code>Porto, Portugal</code></div>
              <div className="nd-f"><span>Time zone</span><code>WET, UTC+0</code></div>
            </div>
          </div>
          <a className="cue" href="#services"><i />Scroll to services</a>
        </section>

        <section id="services" className="svc" data-k="services" aria-labelledby="svc-h">
          <div className="svc-track">
            <div className="svc-stage">
              <div className="svc-l">
                <h2 id="svc-h">Services</h2>
                <p className="lede">I take projects from the interface to the server, and test the result before release.</p>
                <ol className="sl">
                  {SERVICES.map((s, i) => (
                    <li key={s.id} data-s={i}>
                      <span className="sl-n">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3>{s.t}</h3>
                        <p>{s.d}</p>
                        <p className="sl-s">{s.stack}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <Graph />
            </div>
          </div>
        </section>

        <section id="work" className="work" data-k="work" aria-labelledby="work-h">
          <div className="wrap work-h">
            <h2 id="work-h">Selected work</h2>
            <p className="lede">Projects I designed, built and still maintain.</p>
          </div>
          {PROJECTS.map((p, i) => (
            <article key={p.id} className={`pj${i % 2 ? " alt" : ""}`} aria-labelledby={`${p.id}-h`}>
              <div className="pj-strip" aria-hidden="true"><div className="pj-in"><Art id={p.id} /></div></div>
              <div className="wrap pj-w">
                <div className="pj-t">
                  <p className="pj-k">{p.kind}</p>
                  <h3 id={`${p.id}-h`}>{p.name}</h3>
                  <p className="pj-d">{p.d}</p>
                  <ul className="tags" aria-label="Built with">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                  <div className="acts">
                    {p.links.map(([l, h]) => <a key={h} className="lk" href={h} {...ext}>{l}<Ic n="arrow" /></a>)}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        {revs && (
          <section id="reviews" className="revs" data-k="reviews" aria-labelledby="rev-h">
            <div className="wrap">
              <h2 id="rev-h">Client reviews</h2>
              <ul className="rv-l">
                {REVIEWS.map((r) => (
                  <li key={r.who}>
                    <blockquote>{r.q}</blockquote>
                    <p><b>{r.who}</b> {r.role}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section id="contact" className="ct" data-k="contact" aria-labelledby="ct-h">
          <p className="big big-b" aria-hidden="true"><span>CONTACT</span></p>
          <div className="wrap ct-w">
            <h2 id="ct-h">Start a project</h2>
            <p className="lede">Email me a short description of what you need and when you need it.</p>
            <CopyMail />
            <ul className="soc">
              {SOCIAL.map(([ic, l, h, v]) => (
                <li key={l}><a href={h} {...ext}><Ic n={ic} /><b>{l}</b><span className="v">{v}</span></a></li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer id="foot" className="ft">
        <div className="wrap">
          <div className="ft-top">
            <div className="ft-b">
              <p className="ft-n">Henrique Arcangelo</p>
              <p>Software developer in Porto, Portugal.</p>
              <a className="ft-mail" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </div>
            <nav className="ft-c" aria-label="Footer">
              <div>
                <h3>Sections</h3>
                <a href="#services">Services</a>
                <a href="#work">Selected work</a>
                {revs && <a href="#reviews">Reviews</a>}
                <a href="#contact">Contact</a>
              </div>
              <div>
                <h3>Projects</h3>
                {PROJECTS.map((p) => <a key={p.id} href={p.links[0][1]} {...ext}>{p.name}</a>)}
              </div>
              <div>
                <h3>Elsewhere</h3>
                <a href={CONTACT.github} {...ext}>GitHub</a>
                <a href={CONTACT.telegram} {...ext}>Telegram</a>
                <a href={CONTACT.whatsapp} {...ext}>WhatsApp</a>
                <a href={CONTACT.terminal} {...ext}>Terminal</a>
              </div>
            </nav>
          </div>
          <p className="ft-w" aria-hidden="true">ARCANGELO</p>
          <div className="ft-bot">
            <span>© 2026 Henrique Arcangelo</span>
            <span>41.16° N, 8.63° W</span>
            <a href="#home">Back to top</a>
          </div>
        </div>
      </footer>
    </>
  );
}
