import { useState } from "react";
import { sound } from "../sound";

/** Two agents and a piece of string. */
function Cups() {
  const lines = [["Did you check the logs?", "Which cloud are we on again?", "I think the human is watching."], ["Twice. It’s DNS.", "All of them, apparently.", "Act busy."]];
  const [n, setN] = useState(0);
  const said = Math.floor(n / 2) % 3, right = n % 2 === 1;
  return (
    <button type="button" className={`cups ${right ? "is-right" : ""}`} onClick={() => { setN((v) => v + 1); sound.cue("tap"); }} aria-label="Two agents on a paper cup telephone. Press to hear the next line.">
      <span className="cups-say" aria-live="polite" key={n}>{lines[right ? 1 : 0][said]}</span>
      <svg viewBox="0 0 800 130" aria-hidden="true">
        <path key={n} className="string" d="M92 66Q400 104 708 66" />
        <g><path className="cup" d="M20 34L92 44V88L20 98Z" /><path className="rim" d="M20 30V102" /></g>
        <g><path className="cup is-b" d="M780 34L708 44V88L780 98Z" /><path className="rim" d="M780 30V102" /></g>
        <circle className="pulse" key={`p${n}`} r="6" cx="0" cy="0" />
      </svg>
    </button>
  );
}

export default function OffClock({ go }) {
  return (
    <section id="offclock" className="air" data-air="3" data-time="3.12" aria-labelledby="off-title">
      <div className="wrap">
        <header className="air-head outing">
          <div>
            <h2 id="off-title">Off the clock</h2>
            <p className="lead">When I&rsquo;m not coding, I&rsquo;m usually out at an event. Or at another hackathon, which counts as going out.</p>
          </div>
          <a href="#hackathons" onClick={(e) => go(e, "hackathons")}>
            <span className="pass is-1" aria-hidden="true"><b>Hackathon</b><i /></span>
            <span className="pass is-2" aria-hidden="true"><b>Event</b><i /></span>
            <span className="pass is-3" aria-hidden="true"><b>Event</b><i /></span>
            <span className="sr-only">See the hackathons</span>
          </a>
        </header>
        <div className="lately">
          <h3>Lately</h3>
          <p className="lead">I&rsquo;ve been a little too interested in the cloud, and in getting AI agents to talk to each other.</p>
          <Cups />
        </div>
      </div>
    </section>
  );
}
