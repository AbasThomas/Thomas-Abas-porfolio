import { useEffect, useId, useRef, useState } from "react";
import { useLanded } from "../landed";
import { first, last } from "../data/signature";
import { sound } from "../sound";

const SPEED = 5600; // how fast the pen moves, in drawing units a second
const LIFT = 0.05; // the moment it leaves the paper between strokes

/**
 * The name, written by hand. The ink is masked by the path the pen takes, and
 * the mask is drawn stroke by stroke. It waits until the paper lies flat.
 */
export default function Signature({ full = false, delay = 0.25, className = "" }) {
  const id = useId();
  const el = useRef(null);
  const landed = useLanded();
  const [state, setState] = useState("blank"); // blank | writing | written
  const words = full ? [first, last] : [first];

  let at = delay;
  const strokes = words.flatMap((w, i) => w.strokes.map(([d, length]) => {
    const time = Math.max(0.12, length / SPEED), start = at;
    at += time + LIFT;
    return { d, i, time, start };
  }));
  const end = at;

  useEffect(() => {
    if (!landed || state !== "blank") return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setState("writing"); sound.pen(strokes); } }, { threshold: 0.6 });
    io.observe(el.current);
    return () => io.disconnect();
    // The strokes are the same on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [landed, state]);
  useEffect(() => {
    if (state !== "writing") return;
    const t = setTimeout(() => setState("written"), end * 1000 + 80);
    return () => clearTimeout(t);
  }, [state, end]);

  return (
    <svg ref={el} className={`signature is-${state} ${className}`} viewBox={full ? "-20 70 5470 870" : "-20 170 2960 770"} aria-hidden="true">
      <mask id={id} maskUnits="userSpaceOnUse" x="-200" y="-100" width="6000" height="1300">
        {strokes.map((s, k) => (
          <path key={k} d={s.d} pathLength="1" transform={s.i ? "translate(-240 0)" : undefined} style={{ animationDelay: `${s.start.toFixed(3)}s`, animationDuration: `${s.time.toFixed(3)}s` }} />
        ))}
      </mask>
      <g mask={state === "written" ? undefined : `url(#${id})`}>
        {words.map((w, i) => <path key={i} d={w.shape} transform={i ? "translate(-240 0)" : undefined} />)}
      </g>
    </svg>
  );
}
