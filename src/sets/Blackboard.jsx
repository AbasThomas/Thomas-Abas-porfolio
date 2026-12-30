import { useCallback, useEffect, useRef, useState } from "react";
import { Frame, Words } from "./common";

/** One Piece of Chalk: here is a board, and one piece of chalk. */
export default function Blackboard({ film, show, id }) {
  const board = useRef(null), sheet = useRef(null), stick = useRef(null), used = useRef(0);
  const [state, setState] = useState("new"); // new, drawn, out
  const size = useCallback(() => {
    const c = sheet.current, r = board.current.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1);
    if (c.width === Math.round(r.width * k) && c.height === Math.round(r.height * k)) return;
    c.width = Math.round(r.width * k); c.height = Math.round(r.height * k);
    c.getContext("2d").scale(k, k);
  }, []);
  const wipe = () => { const c = sheet.current; c.getContext("2d").clearRect(0, 0, c.width, c.height); used.current = 0; stick.current.style.setProperty("--left", 1); setState("new"); };

  useEffect(() => {
    const el = board.current, c = sheet.current;
    let last = null;
    const at = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const down = (e) => { if (e.button || e.target.closest("button")) return; size(); last = at(e); };
    const move = (e) => {
      if (!last) return;
      const g = c.getContext("2d"), [x, y] = at(e), [a, b] = last, d = Math.hypot(x - a, y - b), all = Math.max(2600, el.clientWidth * 5.5);
      if (d < 2) return;
      if (used.current >= all) { last = null; setState("out"); return; }
      // It gives a rougher line as it gets shorter.
      const left = 1 - used.current / all;
      for (let i = 0; i < d; i += 0.8) {
        const u = i / d, px = a + (x - a) * u, py = b + (y - b) * u;
        for (let j = 0; j < 4; j++) { g.fillStyle = `rgb(240 240 228 / ${(0.18 + Math.random() * 0.5).toFixed(2)})`; const s = 0.6 + Math.random() * 1.5; g.fillRect(px + (Math.random() - 0.5) * (4 + left * 2.4), py + (Math.random() - 0.5) * (4 + left * 2.4), s, s); }
      }
      used.current += d; last = [x, y];
      stick.current.style.setProperty("--left", Math.max(0, left).toFixed(3));
      setState((s) => (s === "new" ? "drawn" : s));
    };
    const up = () => { last = null; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); window.addEventListener("resize", size);
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); window.removeEventListener("resize", size); };
  }, [size]);

  return (
    <article className="set is-classroom" aria-labelledby={id}>
      <div className="wrap">
        <div className="board" ref={board}>
          <canvas ref={sheet} aria-hidden="true" />
          <Words film={film} show={show} id={id} />
          <p className="board-ask hand" aria-live="polite">{{ new: "Go on, draw something.", drawn: "It’s getting shorter.", out: "That was all of it." }[state]}</p>
          <div className="pinned">{[2, 7, 10, 12].map((i, k) => <Frame key={i} film={film} i={i} show={show} style={{ "--r": `${[-3, 2, -1.5, 3][k]}deg` }}><i className="magnet" aria-hidden="true" /></Frame>)}</div>
        </div>
        <div className="ledge">
          <span className="chalk" ref={stick} aria-hidden="true" />
          <button type="button" className="duster" onClick={wipe} disabled={state === "new"}>{state === "out" ? "Take another piece" : "Wipe the board"}</button>
        </div>
      </div>
    </article>
  );
}
