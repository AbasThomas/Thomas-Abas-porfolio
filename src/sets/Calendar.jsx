import { useEffect, useRef, useState } from "react";
import { calm, Frame, useNear, Words } from "./common";

const shots = { 2: 0, 5: 1, 9: 2, 12: 3, 15: 4, 18: 5, 21: 6, 25: 7, 28: 8, 31: 9 };
const spot = (day) => [((day - 1) % 7) * 100 / 7, Math.floor((day - 1) / 7) * 20];

/** It happens in 31 days: the bug is loose in the month. */
export default function Calendar({ film, show, id }) {
  const el = useRef(null), near = useNear(el, true);
  const [day, setDay] = useState(3), [turn, setTurn] = useState(90);
  useEffect(() => {
    if (!near || calm()) return;
    const t = setInterval(() => setDay((d) => {
      const next = [d + 1, d - 1, d + 7, d - 7, d + 8].filter((n) => n > 0 && n < 32 && Math.abs(((n - 1) % 7) - ((d - 1) % 7)) < 2);
      const n = next[Math.floor(Math.random() * next.length)], [a, b] = spot(d), [x, y] = spot(n);
      setTurn((Math.atan2((y - b) * 0.6, x - a) * 180) / Math.PI + 90);
      return n;
    }), 1500);
    return () => clearInterval(t);
  }, [near]);
  const [x, y] = spot(day);
  return (
    <article className="set is-month" ref={el} aria-labelledby={id}>
      <div className="wrap set-pair">
        <Words film={film} show={show} id={id} />
        <div className="month">
          <p className="month-head" aria-hidden="true"><span>31 days</span><span>Catch the bug</span></p>
          <div className="days">
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <div key={d} className={`day ${shots[d] === undefined ? "" : "has-shot"} ${d === day ? "is-bugged" : ""}`}>
                {shots[d] !== undefined && <Frame film={film} i={shots[d]} show={show} />}
                <span aria-hidden="true">{d}</span>
              </div>
            ))}
            <button type="button" className="bug" style={{ left: `${x}%`, top: `${y}%`, "--turn": `${turn}deg` }} onClick={() => show(film, 0)} aria-label={`Catch the bug, and play ${film.title}`}>
              <svg viewBox="0 0 60 60" aria-hidden="true"><path className="legs" d="M14 18L22 24M10 31H20M14 45L22 38M46 18L38 24M50 31H40M46 45L38 38M25 12L21 5M35 12L39 5" /><ellipse cx="30" cy="33" rx="13" ry="17" /><circle cx="30" cy="15" r="7" /><path className="seam" d="M30 18V50" /></svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
