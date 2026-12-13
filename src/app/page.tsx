import Bg from "@/components/Bg";
import CopyMail from "@/components/CopyMail";
import Drive from "@/components/Drive";
import Hud from "@/components/Hud";
import Loader from "@/components/Loader";
import Nav from "@/components/Nav";
import Px from "@/components/Px";
import Story from "@/components/Story";
import { CERTS, CONTACT, JOBS, LANGS, PROJECTS, REVIEWS, SPANS, STACK } from "@/lib/data";

export default function Home() {
  return (
    <>
      <a className="skip" href="#story">Skip to content</a>
      <Loader />
      <Bg />
      <Drive />
      <Hud />
      <Nav />

      <main>
        <section id="home" className="hero" data-shape="dust" data-side="r" data-cam="hero" data-sect="home">
          <div className="wrap">
            <div className="hero-in">
              <p className="tagline"><span className="dot" />Available for freelance work</p>
              <h1>Henrique<br />Arcangelo</h1>
              <p className="role">Full-stack developer <span>&amp;</span> security tester</p>
              <p className="lede">I design and build web apps, mobile apps and AI agents, then test them the way an attacker would. One person who understands the whole stack, from the first sketch to the incident report.</p>
              <div className="btns">
                <a className="btn pri" href="#contact"><Px n="mail" />Contact me</a>
                <a className="btn" href="#work"><Px n="arrow" />See projects</a>
              </div>
              <dl className="meta">
                <div><dt>Based in</dt><dd>Alicante, Spain</dd></div>
                <div><dt>Works</dt><dd>Remote, worldwide</dd></div>
                <div><dt>Speaks</dt><dd>EN / PT / ES</dd></div>
              </dl>
            </div>
          </div>
          <div className="scroll-hint" aria-hidden="true"><span>Scroll</span><i /></div>
        </section>

        <Story />

        <section id="work" className="work-intro" data-shape="code" data-side="r" data-cam="work" data-sect="work">
          <div className="wrap">
            <div className="intro">
              <p className="eyebrow">Selected projects</p>
              <h2>Things I’ve shipped</h2>
              <p className="lede">Open-source tools I maintain and the kind of work I deliver for clients.</p>
            </div>
          </div>
        </section>

        {PROJECTS.map((p, i) => (
          <section key={p.id} className="proj" data-shape={p.shape} data-side={i % 2 ? "r" : "l"} data-cam="work" data-sect="work" aria-labelledby={`${p.id}-h`}>
            <div className="wrap">
              <article className={`panel card ${i % 2 ? "at-l" : "at-r"}`}>
                <header className="card-h"><span>{p.kind}</span><span>P/{String(i + 1).padStart(2, "0")}</span></header>
                <div className="card-b">
                  <h3 id={`${p.id}-h`}>{p.name}</h3>
                  <p className="sub">{p.sub}</p>
                  <p>{p.body}</p>
                  <dl className="rows">
                    {p.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                  </dl>
                  <ul className="chips">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                  {p.links.length > 0 && (
                    <div className="btns">
                      {p.links.map(([l, h], j) => <a key={h} className={`btn${j === 0 ? " pri" : ""}`} href={h}><Px n={l === "PyPI" ? "box" : "code"} />{l === "PyPI" ? "Install from PyPI" : "View on GitHub"}</a>)}
                    </div>
                  )}
                </div>
              </article>
            </div>
          </section>
        ))}

        <section id="xp" className="xp" data-shape="clock" data-side="r" data-cam="xp" data-sect="xp">
          <div className="wrap">
            <div className="col-l">
              <p className="eyebrow">Experience</p>
              <h2>Seven years where problems arrive first</h2>
              <p className="lede">Support desks taught me how software fails for real people. Freelance work taught me how to build it so it doesn’t.</p>
              <div className="panel span">
                <div className="track">
                  {SPANS.map(([a, b, alt], i) => <div key={i} className={`seg${alt ? " alt" : ""}`} style={{ left: `${((a - 2019) / 8) * 100}%`, width: `${((b - a) / 8) * 100}%` }} />)}
                </div>
                <div className="yrs"><span>2019</span><span>2021</span><span>2023</span><span>2025</span><span>2027</span></div>
                <div className="key"><span><i />Full-time roles</span><span><i className="alt" />Freelance and sales</span></div>
              </div>
              <ol className="feed">
                {JOBS.map(([role, org, when, bl]) => (
                  <li key={role} className="panel">
                    <div className="feed-h"><time>{when}</time><span>{org}</span></div>
                    <h3>{role}</h3>
                    <ul>{bl.map((b) => <li key={b}>{b}</li>)}</ul>
                  </li>
                ))}
              </ol>
              <div className="panel note-box">At Concentrix I supported customers of international accounts including <b>Booking.com</b>, <b>Apple</b> and <b>TikTok</b>.</div>
              <h3 className="h-sm">Toolkit</h3>
              <dl className="panel rows wide">
                {STACK.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            </div>
          </div>
        </section>

        <section id="certs" className="certs-s" data-shape="badge" data-side="l" data-cam="xp" data-sect="certs">
          <div className="wrap">
            <div className="col-r">
              <p className="eyebrow">Credentials</p>
              <h2>Certificates and study</h2>
              <p className="lede">Security, DevOps and AI, kept current alongside the day job.</p>
              <ul className="certs">
                {CERTS.map(([n, by, when, ic]) => (
                  <li key={n} className="panel"><Px n={ic} /><div><b>{n}</b><span>{by}{when ? ` / ${when}` : ""}</span></div></li>
                ))}
              </ul>
              <div className="two">
                <div className="panel edu"><p className="eyebrow">Education</p>
                  <div><b>Computer Engineering</b><span>FMU, Faculdade Metropolitana Unida / graduating 2029</span></div>
                  <div><b>Software Development Technician</b><span>ETEC Alberto Santos Dumont / 2021</span></div>
                </div>
                <div className="panel langs"><p className="eyebrow">Languages</p>
                  {LANGS.map(([l, n, lv]) => (
                    <div key={l}><b>{l}</b><div className="meter" role="img" aria-label={lv}>{[0, 1, 2, 3, 4].map((i) => <i key={i} className={i < n ? "f" : undefined} />)}</div><span>{lv}</span></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {REVIEWS.length > 0 && (
          <section id="reviews" data-shape="badge" data-side="r" data-cam="xp" data-sect="certs">
            <div className="wrap">
              <div className="col-l">
                <p className="eyebrow">Clients</p>
                <h2>What clients say</h2>
                <ul className="revs">
                  {REVIEWS.map(([q, who, role, n]) => (
                    <li key={who} className="panel"><div className="stars">{"★".repeat(n)}</div><blockquote>“{q}”</blockquote><b>{who}</b><span>{role}</span></li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        <section id="contact" className="contact" data-shape="mail" data-side="r" data-cam="out" data-sect="contact">
          <div className="wrap">
            <div className="col-l">
              <p className="eyebrow">Contact me</p>
              <h2 className="big">Let’s build something.</h2>
              <p className="lede">Tell me what you’re making, what’s blocking it and when you need it. Email is the best way to reach me.</p>
              <CopyMail />
              <ul className="links">
                <li><a href={CONTACT.telegram}><Px n="send" /><b>Telegram</b><span>{CONTACT.telegramLabel}</span></a></li>
                <li><a href={CONTACT.whatsapp}><Px n="call" /><b>WhatsApp / phone</b><span>{CONTACT.phone}</span></a></li>
                <li><a href={CONTACT.github}><Px n="code" /><b>GitHub</b><span>{CONTACT.githubLabel}</span></a></li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="fl"><Px n="halo" /><div><b>Henrique Arcangelo</b><span>© 2026. Developer and security tester.</span></div></div>
          <div className="fr">
            <a className="pri" href={`mailto:${CONTACT.email}`}><Px n="mail" />{CONTACT.email}</a>
            <a href={CONTACT.telegram}><Px n="send" />Telegram</a>
            <a href={CONTACT.whatsapp}><Px n="call" />{CONTACT.phone}</a>
            <a href={CONTACT.github}><Px n="code" />GitHub</a>
          </div>
        </div>
      </footer>
    </>
  );
}
