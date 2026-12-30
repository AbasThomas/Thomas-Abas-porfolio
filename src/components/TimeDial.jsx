import { useRef, useState } from "react";
import gsap from "gsap";
import NumberFlow from "@number-flow/react";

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

/** Drag through sixty virtual days and watch the queue fire. */
export default function TimeDial() {
  const [day, setDay] = useState(14);
  const tween = useRef(null);
  const fired = events.filter((e) => e.day <= day);

  const advance = () => {
    tween.current?.kill();
    const to = day >= SPAN ? 0 : Math.min(SPAN, Math.floor(day) + 30);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setDay(to);
    const s = { v: day };
    tween.current = gsap.to(s, { v: to, duration: to ? 2.2 : 0.6, ease: "power1.inOut", onUpdate: () => setDay(s.v) });
  };

  return (
    <div className="dial">
      <p className="dial-day"><span>Day</span> <NumberFlow value={Math.floor(day)} /></p>
      <div className="dial-track">
        <div className="dial-ticks" aria-hidden="true">
          {events.map((e) => (
            <i key={e.day} className={`${e.day <= day ? "is-fired" : ""} ${e.bad ? "is-bad" : ""}`} style={{ left: `${(e.day / SPAN) * 100}%` }} />
          ))}
        </div>
        <input
          type="range" min="0" max={SPAN} step="1" value={Math.floor(day)}
          aria-label="Virtual day" aria-valuetext={`Day ${Math.floor(day)}, ${fired.length} events fired`}
          onChange={(e) => { tween.current?.kill(); setDay(+e.target.value); }}
        />
      </div>
      <ol className="dial-log" aria-label="Events fired">
        {events.map((e) => (
          <li key={e.day} className={e.day <= day ? "is-fired" : ""}><span>{String(e.day).padStart(2, "0")}</span> {e.name}</li>
        ))}
      </ol>
      <button type="button" className="link" onClick={advance}>{day >= SPAN ? "Start again" : "Advance 30 days"}</button>
    </div>
  );
}
