import { useRef } from "react";
import { useArrivals } from "../arrivals";
import Scene from "../components/Scene";
import { projects, work } from "../data/letter";
import { sound } from "../sound";

const count = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][work.length] ?? work.length;

/**
 * The route. Each project is its own stop, with a screen to itself.
 * The empty legs in between belong to the plane.
 */
export default function Work({ open, visit }) {
  const el = useRef(null);
  useArrivals(el);
  const fan = projects.filter((p) => p.image && !work.includes(p)).slice(0, 5);
  return (
    <section id="work" className="air" data-air="1" aria-labelledby="work-title" ref={el}>
      <header className="wrap air-head">
        <h2 id="work-title">Side projects</h2>
        <p className="lead">{count} things I&rsquo;m on right now. Pick a stamp, or keep scrolling and let the plane decide.</p>
        <ol className="book-of-stamps" aria-label="Go to a project">
          {work.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => { sound.cue("tap"); visit(p.id); }}>
                <span><img src={p.image.src} alt="" width={p.image.w} height={p.image.h} loading="lazy" decoding="async" /></span>{p.name.replace(/([a-z])([A-Z])/g, "$1\u200b$2")}
              </button>
            </li>
          ))}
        </ol>
      </header>
      {work.map((p) => (
        <div key={p.id} className="stop-and-leg">
          <article className={`stop is-${p.id}`} data-stop={p.id} aria-labelledby={`${p.id}-name`}>
            {/* The picture opens the project too, but the button below is the one keyboards and screen readers use. */}
            <div className="stop-figure scene" data-tuck="side" onClick={() => open(p.id)}><Scene p={p} /></div>
            <div className="wrap stop-text">
              <h3 id={`${p.id}-name`}>{p.name}</h3>
              <div className="stop-words"><p className="stop-line">{p.line}</p>{p.mark && <p className="stop-mark">{p.mark}</p>}</div>
              <button type="button" className="open" data-open={p.id} onClick={() => open(p.id)}>
                <span>Open {p.name}</span>
                <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 21L37 4L25 35L18 24ZM37 4L18 24V34L22 29" /></svg>
              </button>
            </div>
          </article>
          <div className="leg" data-leg />
        </div>
      ))}
      <a className="wrap album-link" href="#all-projects" onClick={(e) => { e.preventDefault(); open("all-projects"); }}>
        <span className="fan" aria-hidden="true">{fan.map((p) => <span key={p.id} className="fan-stamp"><img src={p.image.src} alt="" loading="lazy" /></span>)}</span>
        <span className="album-words"><b>All {projects.length} projects</b><span>Hackathon entries, older work and tools for developers are in the stamp album.</span></span>
      </a>
    </section>
  );
}
