import { useCallback, useEffect, useRef, useState } from "react";
import Audience from "../components/Audience";
import FilmPlayer from "../components/FilmPlayer";
import { channels, films } from "../data/letter";
import { fade } from "../fade";
import Blackboard from "../sets/Blackboard";
import Calendar from "../sets/Calendar";
import Darkroom from "../sets/Darkroom";
import Futures from "../sets/Futures";
import TearOff from "../sets/TearOff";
import Wheel from "../sets/Wheel";
import { sound } from "../sound";

const Arrow = ({ back }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={back ? "M20 12H4M10 5L3.5 12L10 19" : "M4 12H20M14 5L20.5 12L14 19"} /></svg>;
const COUNT = 1650; // how long the leader runs, in ms; scenes.css has the same number

// The set each film left standing behind the screen, by title. The teaser is in the darkroom with its film.
const titled = (t) => films.find((f) => f.title === t);
const sets = [["Eleven Seconds", Darkroom], ["One Piece of Chalk", Blackboard], ["It happens in 31 days", Calendar], ["The Beginning", TearOff], ["The future isn’t one", Futures], ["Introducing TimeShift", Wheel]];

/** The numbers before the picture. */
const Leader = () => (
  <span className="leader" aria-hidden="true">
    <svg viewBox="0 0 320 180"><path d="M0 90H320M160 0V180" /><circle cx="160" cy="90" r="74" /><circle cx="160" cy="90" r="64" /></svg>
    <i className="leader-hand" />
    {[3, 2, 1].map((n, i) => <b key={n} style={{ "--i": i }}>{n}</b>)}
  </span>
);

/** The paper plane unfolds and becomes the screen (see `project` in paper/stage.js). The films are thrown onto it from here. */
export default function Films() {
  const [now, setNow] = useState({ n: 0, from: null, take: 0 });
  const [rolling, setRolling] = useState(false);
  const { n, from, take } = now, film = films[n], house = useRef(null);
  useEffect(() => {
    const el = house.current, dark = () => el.querySelector("video")?.pause();
    el.addEventListener("dark", dark);
    return () => el.removeEventListener("dark", dark);
  }, []);
  const roll = useCallback((on) => setRolling(on), []);

  // While a film runs the house lights are down, and the room takes its colour from the picture.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-rolling", rolling);
    if (!rolling) return;
    const el = house.current, c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
    c.width = c.height = 4;
    const look = () => {
      const v = el.querySelector("video");
      if (!v || v.readyState < 2) return;
      try {
        g.drawImage(v, 0, 0, 4, 4);
        const d = g.getImageData(0, 0, 4, 4).data, sum = [0, 0, 0];
        for (let i = 0; i < 64; i += 4) for (const j of [0, 1, 2]) sum[j] += d[i + j] / 16;
        el.style.setProperty("--glow", `rgb(${sum.map((x) => Math.round(Math.min(255, x * 1.25 + 14))).join(" ")})`);
      } catch { clearInterval(t); } // a film from elsewhere may not be read; the room just stays dark
    };
    const t = setInterval(look, 160);
    look();
    return () => { clearInterval(t); document.documentElement.removeAttribute("data-rolling"); };
  }, [rolling]);

  const turn = (by) => { setRolling(false); setNow((x) => ({ n: (x.n + by + films.length) % films.length, from: null, take: x.take + 1 })); sound.cue("tap"); };
  /** From a strip: back to your seat, and the film starts at that frame. */
  const show = (f, at) => {
    const el = house.current, r = el.getBoundingClientRect(), calm = document.documentElement.dataset.mode === "plain";
    const sit = () => window.scrollTo({ top: r.top + window.scrollY + (calm ? 0 : (r.height - window.innerHeight) * 0.5), behavior: "instant" });
    setNow((x) => ({ n: films.indexOf(f), from: at, take: x.take + 1 })); sound.cue("tap");
    fade(sit);
    el.querySelector("[data-screen]").focus({ preventScroll: true });
  };
  return (
    <section id="films" className="air" data-air="3" data-time="3.62" aria-labelledby="films-title">
      <header className="wrap air-head">
        <div className="marquee">
          <i className="bulbs" aria-hidden="true" /><i className="bulbs is-odd" aria-hidden="true" />
          <h2 id="films-title">Films</h2>
          <p className="lead">It&rsquo;s dark enough now. Take a seat, and the paper will be the screen.</p>
          <p className="marquee-now"><span>Opening with</span> {films[0].title}</p>
        </div>
      </header>
      {/* `is-lit` on this element belongs to the stage, so React must leave its class alone. */}
      <div className="cinema" data-rolling={rolling || undefined} data-cinema ref={house}>
        <div className="cinema-in">
          <i className="beam" aria-hidden="true" />
          <svg className="valance" viewBox="0 0 1600 90" preserveAspectRatio="none" aria-hidden="true">
            <path d={`M0 0H1600V46${Array.from({ length: 10 }, (_, i) => `Q${1520 - i * 160} 104 ${1440 - i * 160} 46`).join("")}Z`} />
            <path className="is-trim" d={`M1600 46${Array.from({ length: 10 }, (_, i) => `Q${1520 - i * 160} 104 ${1440 - i * 160} 46`).join("")}`} />
          </svg>
          <i className="boards" aria-hidden="true" />
          <div className="cinema-screen" data-screen tabIndex={-1} role="group" aria-label="Now showing">
            <i className="drape" aria-hidden="true" /><i className="drape is-right" aria-hidden="true" />
            <div className="cinema-film" key={take}>
              <FilmPlayer film={film} from={from} wait={COUNT} onRoll={roll} />
              {from !== null && <Leader />}
              <i className="flicker" aria-hidden="true" />
            </div>
            <p className="cinema-title"><b>{film.title}</b><span>{film.kind}{film.project && ` for ${film.project}`}, {film.length}</span></p>
          </div>
          <div className="cinema-foot">
            <div className="cinema-about">
              {/* Every caption takes up the room, so the screen never shifts off the paper. */}
              {films.map((f, i) => <p key={f.title} aria-hidden={i !== n}>{f.about}</p>)}
            </div>
            <div className="reel" role="group" aria-label="Change the film">
              <button type="button" aria-label="Previous film" onClick={() => turn(-1)}><Arrow back /></button>
              <span aria-live="polite">{n + 1} of {films.length}</span>
              <button type="button" aria-label="Next film" onClick={() => turn(1)}><Arrow /></button>
            </div>
          </div>
          <Audience />
        </div>
      </div>
      <div className="backlot">
        <header className="wrap">
          <h3>Behind the screen</h3>
          <p className="lead">Every film left its set standing. Press any picture to start it there. And do touch things.</p>
        </header>
        {sets.map(([title, Set], i) => <Set key={title} id={`set-${i}`} film={titled(title)} teaser={titled("Eleven Seconds, the teaser")} show={show} />)}
        <div className="wrap stubs">
          <p>For shorter things, look here.</p>
          {channels.map((c) => (
            <a key={c.name} className="stub" href={c.href} target="_blank" rel="noreferrer"><span>{c.name}</span><b>{c.handle}</b></a>
          ))}
        </div>
      </div>
    </section>
  );
}
