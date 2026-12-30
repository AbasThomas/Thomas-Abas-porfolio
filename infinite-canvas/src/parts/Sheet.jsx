import { useEffect, useRef } from "react";
import { work } from "../data/content";
import { ProjectPicture, ProjectText } from "./Project";

/** A project opened up, lying on the canvas where the project hangs. It grows out of it, at reading size. */
export default function Sheet({ id, from, size, close, open, onHabit }) {
  const el = useRef(null), title = useRef(null);
  const i = work.findIndex((p) => p.id === id), p = work[i], next = work[(i + 1) % work.length];
  const cx = from.x + from.w / 2, cy = from.y + from.h / 2;

  useEffect(() => {
    title.current.focus({ preventScroll: true });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = el.current.animate(
      [{ transform: `scale(${from.w / size.w}, ${from.h / size.h})`, opacity: 0 }, { opacity: 1, offset: 0.45 }, { transform: "none", opacity: 1 }],
      { duration: 720, easing: "cubic-bezier(.2,.75,.2,1)" },
    );
    return () => a.cancel();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, when it opens

  return (
    <section ref={el} className="sheet" data-still aria-labelledby="sheet-title"
      style={{ left: cx - size.w / 2, top: cy - size.h / 2, width: size.w, height: size.h }}>
      <div className="sheet-in" data-scroll tabIndex={-1}>
        <div className="sheet-text">
          <h2 id="sheet-title" ref={title} tabIndex={-1}>{p.name}</h2>
          <p className="p-line">{p.line}</p>
          <ProjectText p={p} onHabit={onHabit} />
        </div>
        <div className={`sheet-picture is-${id}`}><ProjectPicture p={p} eager /></div>
      </div>
      <div className="sheet-foot">
        <button type="button" className="link" onClick={close}>Back to my work</button>
        <button type="button" className="link" onClick={() => open(next.id)}>Next: {next.name}</button>
      </div>
    </section>
  );
}
