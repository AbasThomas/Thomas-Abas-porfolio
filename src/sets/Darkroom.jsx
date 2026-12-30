import { useRef, useState } from "react";
import { sound } from "../sound";
import { Frame, useNear, Words } from "./common";

const lines = [[0, 1, 2, 3, 4], [5, 7, 8, 10]];

/** Eleven Seconds: the prints are still drying. It is red in here until somebody finds the light. */
export default function Darkroom({ film, teaser, show, id }) {
  const el = useRef(null), near = useNear(el), [light, setLight] = useState(false);
  return (
    <article className={`set is-darkroom ${near ? "is-near" : ""} ${light ? "is-light" : ""}`} ref={el} aria-labelledby={id}>
      <div className="darkroom">
      <div className="wrap darkroom-top">
        <Words film={film} show={show} id={id} />
        <button type="button" className="cord" aria-pressed={light} onClick={() => { setLight((v) => !v); sound.cue("tap"); }}>
          <svg viewBox="0 0 40 260" aria-hidden="true"><path d="M20 0V214" /><path className="knob" d="M20 210C31 210 31 240 20 246C9 240 9 210 20 210Z" /></svg>
          <span>{light ? "Light off" : "Light on"}</span>
        </button>
      </div>
      {lines.map((row, r) => (
        <div className="drying" key={r}>
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q500 96 1000 4" /></svg>
          {row.map((i, k) => { const x = (k + 0.5) / row.length; return <Frame key={i} film={film} i={i} show={show} className="print-out" style={{ "--y": 4 * x * (1 - x), "--i": r * 4 + k, "--r": `${[-1.6, 1.2, -0.7, 1.9, -1.3][k]}deg` }}><i className="peg" aria-hidden="true" /></Frame>; })}
        </div>
      ))}
      <div className="bench">
        <div className="wrap">
          <div className="tray"><Frame film={teaser} i={2} show={show} /><i className="ripple" aria-hidden="true" /></div>
          <div className="tray is-empty" aria-hidden="true"><i className="ripple" /></div>
          <p><b>{teaser.title.replace("Eleven Seconds, t", "T")}</b><span>{teaser.length}, still in the tray</span></p>
        </div>
      </div>
      </div>
    </article>
  );
}
