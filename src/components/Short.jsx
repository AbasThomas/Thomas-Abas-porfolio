import { useEffect, useRef } from "react";
import { education, experience, hackathons, person, projects, socials, toolbox, work } from "../data/letter";
import { useTrap } from "../trap";
import Clipped from "./Clipped";
import ResumeTicket from "./ResumeTicket";

/** The whole letter as a postcard, for people with thirty seconds. Same facts, from the same file. */
export default function Short({ close, open }) {
  const el = useRef(null), title = useRef(null);
  useEffect(() => { title.current.focus({ preventScroll: true }); }, []);
  useTrap(el, title);

  return (
    <div className="detail short" ref={el} role="dialog" aria-modal="true" aria-labelledby="short-title">
      <div className="detail-bar">
        <button type="button" className="back" onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M10 5L3.500 12L10 19" /></svg>Back to the letter
        </button>
        <a className="link" href={person.resume} download={person.resumeName}>Résumé</a>
      </div>
      <article className="short-in">
        <header className="postcard">
          <div className="postcard-says">
            <h2 id="short-title" ref={title} tabIndex={-1}>{person.name}</h2>
            <p className="lead">Software engineer in Nigeria, coding since I was twelve. I build web apps, mobile apps and tools for other developers.</p>
            <div className="postcard-do">
              <a className="send" href={`mailto:${person.email}`}>Email me</a>
              <a className="link" href={person.resume} download={person.resumeName}>Download my résumé</a>
            </div>
          </div>
          <div className="postcard-to">
            <svg className="cancel" viewBox="0 0 230 90" aria-hidden="true"><circle cx="46" cy="45" r="36" /><circle cx="46" cy="45" r="25" /><path d="M88 20q12-9 24 0t24 0 24 0 24 0 24 0M88 37q12-9 24 0t24 0 24 0 24 0 24 0M88 54q12-9 24 0t24 0 24 0 24 0 24 0M88 71q12-9 24 0t24 0 24 0 24 0 24 0" /></svg>
            <img className="postcard-stamp" src="/paper/env-stamp.webp" alt="A stamp with an illustration of Thomas in a green hat" />
            <ul className="hand">
              {experience.slice(0, 2).map((e) => <li key={e.org}><b>{e.org}</b> {e.roles.map((r) => r.role.toLowerCase()).join(", ")}</li>)}
              <li><a href={socials[0].href} target="_blank" rel="noreferrer">github.com/AbasThomas</a></li>
            </ul>
          </div>
        </header>

        <section aria-labelledby="short-work">
          <div className="short-top"><h3 id="short-work">Side projects</h3><button type="button" className="link" onClick={() => open("all-projects")}>All {projects.length} projects</button></div>
          <ul className="snaps">
            {work.map((p) => (
              <li key={p.id} className={`is-${p.id}`}>
                <button type="button" onClick={() => open(p.id)}>
                  <span className="snap"><img src={p.image.src} alt="" width={p.image.w} height={p.image.h} loading="lazy" decoding="async" /></span>
                  <b>{p.name}</b><span>{p.line}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="short-jobs">
          <div className="short-top"><h3 id="short-jobs">Professional work</h3></div>
          <ul className="posts">
            {experience.map((e) => (
              <li key={e.org}>
                <div className="post-card"><Clipped org={e.org} otherwise={<b>{e.org}</b>} /></div>
                {e.roles.map((r) => <h4 key={r.role}>{r.role}</h4>)}
                <p>{e.roles[0].from} to {e.roles[0].to}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="short-pair">
          <section aria-labelledby="short-hacks">
            <div className="short-top"><h3 id="short-hacks">Hackathons</h3></div>
            <ul className="results">
              {hackathons.filter((h) => h.prizes || h.crowd || h.short).map((h) => (
                <li key={h.id}><b>{h.tag}</b><button type="button" className="link" onClick={() => open(h.id)}>{h.name}</button><span>{h.event}</span></li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="short-tools">
            <div className="short-top"><h3 id="short-tools">Toolbox</h3></div>
            <dl className="short-tools">
              {toolbox.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{t.items}</dd></div>)}
              <div><dt>Studied</dt><dd>{education.what}, {education.where}, {education.when}</dd></div>
            </dl>
          </section>
        </div>

        <ResumeTicket />

        <footer>
          <ul className="links">{socials.map((s) => <li key={s.name}><a className="link" href={s.href} target="_blank" rel="noreferrer">{s.name}</a></li>)}</ul>
          <button type="button" className="open" onClick={close}>Read the whole letter</button>
        </footer>
      </article>
    </div>
  );
}
