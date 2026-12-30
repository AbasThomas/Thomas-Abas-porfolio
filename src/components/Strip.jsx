import { useEffect, useRef } from "react";

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * A length of film. It travels as the page scrolls, until somebody takes hold of it.
 * Every frame is a button that starts the film from that moment.
 */
export default function Strip({ film, backwards, onFrame }) {
  const run = useRef(null);
  const { src, at } = film.strip;
  useEffect(() => {
    const el = run.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let held = false, seen = false, raf = 0, drag = null;
    const slide = () => {
      raf = 0;
      if (held || !seen) return;
      const r = el.getBoundingClientRect(), k = Math.min(1, Math.max(0, 1 - (r.top + r.height) / (window.innerHeight + r.height)));
      el.scrollLeft = (el.scrollWidth - el.clientWidth) * (backwards ? 1 - k : k);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(slide); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) held = false; ask(); });
    const hold = () => { held = true; };
    // With a mouse, it can be pulled along by hand.
    const down = (e) => { hold(); if (e.pointerType === "mouse" && e.button === 0) drag = { x: e.clientX, from: el.scrollLeft, moved: false }; };
    const move = (e) => { if (!drag) return; const by = e.clientX - drag.x; if (Math.abs(by) > 5) { drag.moved = true; el.classList.add("is-pulled"); } if (drag.moved) el.scrollLeft = drag.from - by; };
    const up = () => { if (!drag) return; const pulled = drag.moved; drag = null; setTimeout(() => el.classList.remove("is-pulled"), 0); if (pulled) el.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true }); };
    const wheel = (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) hold(); };
    io.observe(el);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    el.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    el.addEventListener("focusin", hold); el.addEventListener("wheel", wheel, { passive: true }); el.addEventListener("touchstart", hold, { passive: true });
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
      el.removeEventListener("pointerdown", down); el.removeEventListener("focusin", hold); el.removeEventListener("wheel", wheel); el.removeEventListener("touchstart", hold);
    };
  }, [backwards]);
  return (
    <div className="run" ref={run} role="group" aria-label={`Frames from ${film.title}`}>
      <div className={`celluloid ${film.tall ? "is-tall" : ""}`} style={{ "--n": at.length }}>
        <span className="edge-print" aria-hidden="true">{at.map((t, i) => <i key={t}>{i % 3 ? i + 1 : film.title}</i>)}</span>
        <div className="exposed">
          <img src={src} alt="" width={film.tall ? at.length * 216 : at.length * 384} height={film.tall ? 384 : 216} loading="lazy" decoding="async" draggable="false" />
          {at.map((t) => (
            <button key={t} type="button" className="cell" onClick={() => onFrame(film, t)} aria-label={`Play ${film.title} from ${clock(t)}`}><span aria-hidden="true">{clock(t)}</span></button>
          ))}
        </div>
      </div>
    </div>
  );
}
