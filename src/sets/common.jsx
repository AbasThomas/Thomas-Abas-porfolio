/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState } from "react";

export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True once the element has come near the screen; with `live`, only for as long as it is there. */
export function useNear(ref, live) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); if (!live) io.disconnect(); } else if (live) setNear(false); }, { rootMargin: live ? "0px" : "10% 0px -12% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, live]);
  return near;
}

/** One picture out of a film. Pressing it starts the film from there. */
export function Frame({ film, i, show, className = "", children, ...rest }) {
  const { src, at } = film.strip;
  return (
    <button type="button" className={`still ${film.tall ? "is-tall" : ""} ${className}`} onClick={() => show(film, at[i])} aria-label={`Play ${film.title} from ${clock(at[i])}`} {...rest}>
      <span className="pic" style={{ backgroundImage: `url(${src})`, backgroundSize: `${at.length * 100}% 100%`, backgroundPosition: `${(i / (at.length - 1)) * 100}% 0` }} />
      <span className="from" aria-hidden="true">{clock(at[i])}</span>
      {children}
    </button>
  );
}

export function Words({ film, show, id, children }) {
  return (
    <div className="set-words">
      <h4 id={id}>{film.title}</h4>
      <p>{film.about}</p>
      <p className="set-kind">{film.kind}{film.project && ` for ${film.project}`}, {film.length}</p>
      <div className="set-do">
        <button type="button" className="open" onClick={() => show(film, 0)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4L20 12L6 20Z" /></svg>Play it</button>
        {children}
      </div>
    </div>
  );
}
