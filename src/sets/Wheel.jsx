import { useEffect, useRef, useState } from "react";
import { calm, clock, Frame, Words } from "./common";

const marks = Array.from({ length: 60 }, (_, i) => i);

/** Introducing TimeShift: a clock you can turn. It also turns a little as you scroll. */
export default function Wheel({ film, show, id }) {
  const wheel = useRef(null), { at, src } = film.strip, n = at.length, step = 360 / n;
  const [top, setTop] = useState(0);
  useEffect(() => {
    const el = wheel.current;
    let own = 0, raf = 0, drag = null, moved = false;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), k = calm() ? 0 : (window.innerHeight - r.top) / (window.innerHeight + r.height);
      if (k < -0.2 || k > 1.2) return;
      const turn = own - k * 260;
      el.style.setProperty("--turn", `${turn.toFixed(2)}deg`);
      setTop(((Math.round(-turn / step) % n) + n) % n);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const angle = (e) => { const r = el.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
    const down = (e) => { drag = angle(e); moved = false; };
    const move = (e) => { if (drag === null) return; const a = angle(e); let d = a - drag; if (d > 180) d -= 360; if (d < -180) d += 360; if (Math.abs(d) > 1.5) moved = true; if (moved) { own += d; drag = a; ask(); } };
    const up = () => { if (drag !== null && moved) { el.classList.add("was-turned"); setTimeout(() => el.classList.remove("was-turned"), 30); } drag = null; };
    const click = (e) => { if (el.classList.contains("was-turned") || moved) { e.stopPropagation(); e.preventDefault(); moved = false; } };
    paint();
    window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask);
    el.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); el.addEventListener("click", click, true);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); el.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); el.removeEventListener("click", click, true); };
  }, [n, step]);
  return (
    <article className="set is-clockwork" aria-labelledby={id}>
      <div className="wrap set-pair">
        <Words film={film} show={show} id={id} />
        <div className="wheel" ref={wheel} style={{ "--n": n }}>
          <svg viewBox="-100 -100 200 200" aria-hidden="true">{marks.map((m) => <path key={m} d={m % 5 ? "M0-98V-95" : "M0-98V-91"} transform={`rotate(${m * 6})`} />)}<circle r="99" /><circle r="44" /></svg>
          <i className="pointer" aria-hidden="true" />
          {at.map((t, i) => <div key={t} className={`tooth ${i === top ? "is-top" : ""}`} style={{ "--a": `${i * step}deg` }}><Frame film={film} i={i} show={show} /></div>)}
          <div className="hub" aria-hidden="true"><span className="pic" style={{ backgroundImage: `url(${src})`, backgroundSize: `${n * 100}% 100%`, backgroundPosition: `${(top / (n - 1)) * 100}% 0` }} /><b>{clock(at[top])}</b></div>
        </div>
      </div>
    </article>
  );
}
