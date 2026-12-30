import { useEffect, useRef, useState } from "react";

// The subscription scenario that ships with TimeShift, event for event.
const events = [
  { day: 3, name: "trial.expired" },
  { day: 5, name: "payment.failed", bad: true },
  { day: 6, name: "payment.retry" },
  { day: 7, name: "account.suspended", bad: true },
  { day: 14, name: "subscription.charge" },
  { day: 25, name: "subscription.reminder" },
  { day: 32, name: "subscription.reminder" },
  { day: 39, name: "subscription.reminder" },
  { day: 44, name: "subscription.charge" },
];
const SPAN = 60;

/** Sixty virtual days. Move the clock and the queue fires in order. */
export default function TimeDial({ log = false }) {
  const [day, setDay] = useState(14);
  const raf = useRef(0);
  const fired = events.filter((e) => e.day <= day);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const advance = () => {
    cancelAnimationFrame(raf.current);
    const from = day, to = day >= SPAN ? 0 : Math.min(SPAN, Math.floor(day) + 30), ms = to ? 2200 : 500, t0 = performance.now();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setDay(to);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      setDay(from + (to - from) * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2));
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  return (
    <div className="dial" data-still>
      <p className="dial-day">Day {Math.floor(day)}</p>
      <p className="dial-last" aria-live="off">{fired.length ? fired[fired.length - 1].name : "nothing yet"}</p>
      <div className="dial-track">
        <div className="dial-ticks" aria-hidden="true">
          {events.map((e) => <i key={e.day} className={`${e.day <= day ? "is-fired" : ""} ${e.bad ? "is-bad" : ""}`} style={{ left: `${(e.day / SPAN) * 100}%` }} />)}
          <b style={{ left: `${(day / SPAN) * 100}%` }} />
        </div>
        <input
          type="range" min="0" max={SPAN} step="1" value={Math.floor(day)}
          aria-label="Virtual day" aria-valuetext={`Day ${Math.floor(day)}, ${fired.length} events fired`}
          onChange={(e) => { cancelAnimationFrame(raf.current); setDay(+e.target.value); }}
        />
      </div>
      <button type="button" className="link" onClick={advance}>{day >= SPAN ? "Start again" : "Advance 30 days"}</button>
      {log && (
        <ol className="dial-log" aria-label="Events, in the order they fire">
          {events.map((e) => <li key={e.day} className={`${e.day <= day ? "is-fired" : ""} ${e.bad ? "is-bad" : ""}`}><span>Day {e.day}</span>{e.name}</li>)}
        </ol>
      )}
    </div>
  );
}
