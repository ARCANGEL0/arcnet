import Bg from "@/components/Bg";
import CopyMail from "@/components/CopyMail";
import Drive from "@/components/Drive";
import Head from "@/components/Head";
import Hud from "@/components/Hud";
import Loader from "@/components/Loader";
import Nav from "@/components/Nav";
import Px from "@/components/Px";
import Story from "@/components/Story";
import { CERTS, CONTACT, JOBS, LANGS, PROJECTS, REVIEWS, SPANS, STACK } from "@/lib/data";

const nn = (i: number) => String(i).padStart(2, "0");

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
              <p className="status"><span className="dm" aria-hidden="true" />Available for freelance work</p>
              <h1>Henrique<br />Arcangelo</h1>
              <p className="role">Full-stack developer and security tester</p>
              <p className="lede">I design and build web apps, mobile apps and AI agents, then test them the way an attacker would.</p>
              <p className="loc"><Px n="pin" />Based in Porto, Portugal</p>
            </div>
          </div>
          <div className="cue" aria-hidden="true"><i /><span>Scroll</span></div>
        </section>

        <Story />

        <section id="work" className="sec work" data-shape="code" data-side="r" data-cam="work" data-sect="work" data-sub="0.08" aria-labelledby="work-h">
          <div className="wrap">
            <div className="col">
              <Head n="03" t="Projects" s="Selected work" id="work-h" />
              <p className="lede">Two open-source tools I maintain, and the kind of work I deliver for clients.</p>
            </div>
          </div>
        </section>

        {PROJECTS.map((p, i) => (
          <section key={p.id} className="proj" data-shape={p.shape} data-side={i % 2 ? "r" : "l"} data-cam="work" data-sect="work" data-sub={String((i + 1) / (PROJECTS.length + 0.5))} aria-labelledby={`${p.id}-h`}>
            <div className="wrap">
              <article className={`dos${i % 2 ? "" : " at-r"}`}>
                <div className="dos-bar">
                  <span>{p.kind}</span>
                  <span className="dos-no">P-{nn(i + 1)}</span>
                  <span className="dos-ctl" aria-hidden="true"><i>_</i><i>×</i></span>
                </div>
                <div className="dos-b">
                  <div className="dos-t">
                    <span className="dos-n" aria-hidden="true">{nn(i + 1)}</span>
                    <div>
                      <h3 id={`${p.id}-h`}>{p.name}</h3>
                      <p className="sub">{p.sub}</p>
                    </div>
                  </div>
                  <p>{p.body}</p>
                  <dl className="spec">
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

        <section id="xp" className="sec" data-shape="clock" data-side="r" data-cam="xp" data-sect="xp" aria-labelledby="xp-h">
          <div className="wrap">
            <div className="col">
              <Head n="04" t="Experience" s="Work history" id="xp-h" />
              <p className="lede">Support desks taught me how software fails for real people. Freelance work taught me how to build it so it doesn’t.</p>
              <div className="tl">
                <div className="track">
                  {SPANS.map(([a, b, alt], i) => <div key={i} className={`seg${alt ? " alt" : ""}`} style={{ left: `${((a - 2019) / 8) * 100}%`, width: `${((b - a) / 8) * 100}%` }} />)}
                </div>
                <div className="yrs"><span>2019</span><span>2021</span><span>2023</span><span>2025</span><span>2027</span></div>
                <div className="key"><span><i />Full-time roles</span><span><i className="alt" />Freelance and sales</span></div>
              </div>
              <ol className="log">
                {JOBS.map(([role, org, when, bl]) => (
                  <li key={role}>
                    <time>{when}</time>
                    <div>
                      <h3>{role}</h3>
                      <span className="org">{org}</span>
                      <ul>{bl.map((b) => <li key={b}>{b}</li>)}</ul>
                    </div>
                  </li>
                ))}
              </ol>
              <h3 className="h-sm">Toolkit</h3>
              <dl className="spec one">
                {STACK.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            </div>
          </div>
        </section>

        <section id="certs" className="sec" data-shape="badge" data-side="l" data-cam="certs" data-sect="certs" aria-labelledby="certs-h">
          <div className="wrap">
            <div className="col at-r">
              <Head n="05" t="Credentials" s="Certificates and study" id="certs-h" />
              <ul className="inv">
                {CERTS.map(([n, by, when, ic]) => (
                  <li key={n}><span className="slot"><Px n={ic} /></span><div><b>{n}</b><span>{by}{when ? `, ${when}` : ""}</span></div></li>
                ))}
              </ul>
              <div className="two">
                <div>
                  <h3 className="h-sm">Education</h3>
                  <dl className="edu">
                    <div><dt>Computer Engineering</dt><dd>FMU, Faculdade Metropolitana Unida. Graduating 2029</dd></div>
                    <div><dt>Software Development Technician</dt><dd>ETEC Alberto Santos Dumont, 2021</dd></div>
                  </dl>
                </div>
                <div>
                  <h3 className="h-sm">Languages</h3>
                  <ul className="langs">
                    {LANGS.map(([l, n, lv]) => (
                      <li key={l}><b>{l}</b><span className="meter" role="img" aria-label={`${lv}, ${n} of 5`}>{[0, 1, 2, 3, 4].map((i) => <i key={i} className={i < n ? "f" : undefined} />)}</span><span>{lv}</span></li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {REVIEWS.length > 0 && (
          <section id="reviews" className="sec" data-shape="badge" data-side="r" data-cam="certs" data-sect="certs" data-sub="0.9" aria-labelledby="rev-h">
            <div className="wrap">
              <div className="col">
                <h3 id="rev-h" className="h-sm">What clients say</h3>
                <ul className="revs">
                  {REVIEWS.map(([q, who, role, n]) => (
                    <li key={who}><div className="stars" aria-label={`${n} of 5 stars`}>{"★".repeat(n)}</div><blockquote>“{q}”</blockquote><b>{who}</b><span>{role}</span></li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        <section id="contact" className="sec contact" data-shape="mail" data-side="r" data-cam="out" data-sect="contact" aria-labelledby="contact-h">
          <div className="wrap">
            <div className="col">
              <Head n="06" t="Contact" s="Start a project" id="contact-h" />
              <p className="big-t">Let’s build something.</p>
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
          <div className="fl"><Px n="halo" /><div><b>Henrique Arcangelo</b><span>© 2026. Developer and security tester, Porto.</span></div></div>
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
