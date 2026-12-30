import { useRef, useState } from "react";
import { sound } from "../sound";
import { Frame, Words } from "./common";

const days = [1, 1, 1, 2, 2, 19, 47, 83, 112, 187, 212, 212, 212]; // as they are numbered in the film
const floor = [[8, 74, -14], [22, 82, 9], [36, 78, -6], [48, 84, 13], [88, 80, -9], [94, 62, 16], [13, 88, 22], [30, 90, -19], [42, 92, 6], [85, 90, 11], [96, 86, -23], [54, 91, -11]];

/** The Beginning: one page a day. They land where they land. */
export default function TearOff({ film, show, id }) {
  const [k, setK] = useState(0), block = useRef(null), last = days.length - 1;
  const tear = () => { sound.cue("fold"); setK((n) => (n === last ? 0 : n + 1)); };
  return (
    <article className="set is-desk" aria-labelledby={id}>
      <div className="torn">
        {floor.slice(0, k).map(([x, y, r], i) => <Frame key={i} film={film} i={i} show={show} className="torn-page" style={{ "--x": x, "--y": y, "--r": `${r}deg` }}><b aria-hidden="true">Day {days[i]}</b></Frame>)}
      </div>
      <div className="wrap set-pair">
        <Words film={film} show={show} id={id} />
        <div className="block" ref={block}>
          <div className="day-leaf" key={k}>
            <p aria-live="polite">Day <b>{days[k]}</b></p>
            <Frame film={film} i={k} show={show} />
          </div>
          <button type="button" className="tear" onClick={tear}>{k === last ? "Start again" : "Tear it off"}</button>
        </div>
      </div>
    </article>
  );
}
