import { useEffect, useRef, useState } from "react";
import { calm, clock, useNear, Words } from "./common";

// What each moment is called, in the order of `strip.at`, and the light it has. The colours are the specialists' own.
const moments = [["One decision", "#d3d7da"], ["Countless possibilities", "#a48be6"], ["What could go wrong", "#ee9364"], ["Many perspectives", "#e2ab4c"], ["The challenge", "#e2605c"], ["The argument", "#5a92f2"], ["The verdict", "#d3d7da"], ["Three futures", "#46b48b"], ["Not just one", "#e791c6"]];
const n = moments.length, row = (i) => ((i + 0.5) / n) * 100;

/** The future isn't one: every line leaves the same sphere. Follow one and it leads to the screen. */
export default function Futures({ film, show, id }) {
  const el = useRef(null), near = useNear(el), here = useNear(el, true);
  const [on, setOn] = useState(0), [held, setHeld] = useState(false);
  const { src, at } = film.strip, [name, colour] = moments[on];
  // Until somebody chooses, it wanders from one to the next.
  useEffect(() => {
    if (!here || held || calm()) return;
    const t = setInterval(() => setOn((i) => (i + 1) % n), 2600);
    return () => clearInterval(t);
  }, [here, held]);
  const pick = (i) => { setHeld(true); setOn(i); };
  return (
    <article className={`set is-futures ${near ? "is-near" : ""}`} aria-labelledby={id}>
      <div className="wrap">
        <Words film={film} show={show} id={id} />
        <div className="fan-out" ref={el} style={{ "--c": colour }}>
          <img className="fan-orb" src="/assets/work/oracle-orb.webp" width="476" height="476" alt="" loading="lazy" />
          <svg className="fan-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[...moments.keys()].sort((a, b) => (a === on) - (b === on)).map((i) => <path key={i} className={i === on ? "is-on" : undefined} d={`M0 50C45 50 45 ${row(i)} 100 ${row(i)}`} />)}
          </svg>
          <ul className="fan-list" aria-label={`Moments in ${film.title}`}>
            {moments.map(([label, c], i) => (
              <li key={label}>
                <button type="button" aria-pressed={i === on} style={{ "--c": c }} onClick={() => pick(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") pick(i); }} onFocus={() => pick(i)}><i aria-hidden="true" />{label}</button>
              </li>
            ))}
          </ul>
          <svg className="fan-lines is-last" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path className="is-on" d={`M0 ${row(on)}C55 ${row(on)} 45 50 100 50`} /></svg>
          <div className="fan-screen">
            <button type="button" className="still" onClick={() => show(film, at[on])} aria-label={`Play ${film.title} from ${clock(at[on])}, ${name}`}>
              {at.map((t, i) => <span key={t} className={`pic ${i === on ? "is-on" : ""}`} style={{ backgroundImage: `url(${src})`, backgroundSize: `${n * 100}% 100%`, backgroundPosition: `${(i / (n - 1)) * 100}% 0` }} />)}
              <span className="fan-play" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M14 10L31 20L14 30Z" /></svg></span>
            </button>
            <p aria-hidden="true"><b>{name}</b><span>Plays from {clock(at[on])}</span></p>
          </div>
        </div>
      </div>
    </article>
  );
}
