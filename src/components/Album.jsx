import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { person, projects } from "../data/letter";
import { fade } from "../fade";
import { useTrap } from "../trap";

const kinds = ["Everything", ...new Set(projects.map((p) => p.kind))];
const plural = { Product: "Products", Hackathon: "Hackathons", "Developer tool": "Developer tools", Concept: "Concepts", "Artist site": "Artist sites" };

/** Every project, as a page of a stamp album. It has its own address: #all-projects. */
export default function Album({ close, open, back }) {
  const el = useRef(null), title = useRef(null);
  const [kind, setKind] = useState("Everything");
  useEffect(() => {
    const from = back && el.current.querySelector(`[data-stamp="${back}"]`);
    if (from) { from.scrollIntoView({ block: "center" }); from.focus({ preventScroll: true }); } else title.current.focus({ preventScroll: true });
  }, [back]);
  useTrap(el, title);

  const pick = (k) => {
    fade(() => flushSync(() => setKind(k)));
  };
  const list = projects.filter((p) => kind === "Everything" || p.kind === kind);

  return (
    <div className="detail album" ref={el} role="dialog" aria-modal="true" aria-labelledby="album-title">
      <div className="detail-bar">
        <button type="button" className="back" onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M10 5L3.500 12L10 19" /></svg>Back to the letter
        </button>
        <a className="link" href={`mailto:${person.email}`}>Email me</a>
      </div>
      <div className="album-in">
        <header>
          <h2 id="album-title" ref={title} tabIndex={-1}>All projects</h2>
          <div className="album-kinds" role="group" aria-label="Show">
            {kinds.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => pick(k)}>{plural[k] ?? k}</button>)}
          </div>
        </header>
        <p className="sr-only" role="status">{list.length} projects shown</p>
        <ul className={`stamps ${kind === "Everything" ? "" : "is-few"}`}>
          {list.map((p) => (
            <li key={p.id} className={`is-${p.id}`} style={{ viewTransitionName: `stamp-${p.id}` }}>
              <button type="button" className="stamp" data-stamp={p.id} onClick={() => open(p.id)}>
                <span className="stamp-face">
                  {p.image ? <img src={p.image.src} alt="" loading="lazy" decoding="async" /> : <span className="stamp-word">{p.name}</span>}
                </span>
                <span className="stamp-name">{p.name}</span>
                <span className="stamp-line">{p.line}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
