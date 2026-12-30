import { useEffect, useRef } from "react";
import { films, projects as work } from "../data/letter";
import { Landed } from "../landed";
import { useTrap } from "../trap";
import Council from "./Council";
import Cutout from "./Cutout";
import { EnvFile, FanOut } from "./Drawings";
import FilmPlayer from "./FilmPlayer";
import Insert from "./Insert";
import Shot from "./Shot";
import TimeDial from "./TimeDial";

const how = {
  timeshift: { title: "Try it", text: "This is the demo that ships with TimeShift: one subscription, sixty days, nine events. Move the clock.", el: <TimeDial /> },
  envvy: { title: "What happens to the file", text: "The names stay readable. The values are sealed. Every save is a version you can go back to.", el: <div className="how-small"><EnvFile /></div> },
  oracle: { title: "Who gets a say", text: "Seven agents, one order of play.", el: <Council /> },
  eventping: { title: "Where one reminder goes", text: "You write it once. It arrives wherever each guest already is.", el: <div className="how-small"><FanOut /></div> },
};

/** One project, opened up. It covers the page like a letter laid on top of it. */
export default function ProjectDetail({ id, close, open }) {
  const el = useRef(null), title = useRef(null);
  const i = work.findIndex((p) => p.id === id), p = work[i], next = work[(i + 1) % work.length];
  const reels = films.filter((f) => f.project === p.name);

  useEffect(() => {
    el.current.scrollTop = 0;
    title.current.focus({ preventScroll: true });
  }, [id]);
  useTrap(el, title);

  const mech = how[p.id];
  return (
    <Landed.Provider value={true}>
      <div className={`detail is-${p.id}`} ref={el} role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <div className="detail-bar">
          <button type="button" className="back" onClick={close}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M10 5L3.500 12L10 19" /></svg>Back
          </button>
          <span>{i + 1} of {work.length}</span>
        </div>
        <article className="detail-in">
          <header className="detail-head">
            <h2 id="detail-title" ref={title} tabIndex={-1}>{p.name}</h2>
            <p>{p.line}</p>
          </header>
          {p.image && <div className="detail-hero"><Cutout p={p} eager /></div>}

          <div className="detail-body">
            <dl className="facts">
              {p.status && <div><dt>Where it stands</dt><dd>{p.status}</dd></div>}
              {p.stack && <div><dt>Built with</dt><dd>{p.stack}</dd></div>}
              {p.links.length > 0 && (
                <div><dt>Go and see</dt>{p.links.map((l) => <dd key={l.href}><a className="link" href={l.href} target="_blank" rel="noreferrer">{l.label}</a></dd>)}</div>
              )}
            </dl>
            <div className="detail-text">
              <p className="lead">{p.about}</p>
              {p.part && <><h3>My part</h3><p>{p.part}</p></>}
            </div>
          </div>

          {p.hard && (
            <Insert key={p.id} name={p.name}>
              <h3>The hard part</h3>
              <p className="lead">{p.hard}</p>
            </Insert>
          )}

          {mech && (
            <section className="mech">
              <div className="mech-text"><h3>{mech.title}</h3><p>{mech.text}</p></div>
              <div className="mech-el">{mech.el}</div>
            </section>
          )}
          {p.more && (
            <section className="more" aria-label="More pictures">
              {p.more.map((m) => <figure key={m.src}><Shot image={m} /><figcaption>{m.text}</figcaption></figure>)}
            </section>
          )}
          {p.film && (
            <section className="detail-film">
              <h3>{reels.length > 1 ? "The films" : "The film"}</h3>
              <div className={reels.length > 1 ? "reels" : ""}>{reels.map((f) => <div key={f.title}><FilmPlayer film={f} />{reels.length > 1 && <><h4>{f.title}</h4><p>{f.length}</p></>}</div>)}</div>
            </section>
          )}
        </article>
        <footer className="detail-next">
          <button type="button" onClick={() => open(next.id)}><span>Next stop</span>{next.name}</button>
          <button type="button" className="back" onClick={close}>Back</button>
        </footer>
      </div>
    </Landed.Provider>
  );
}
