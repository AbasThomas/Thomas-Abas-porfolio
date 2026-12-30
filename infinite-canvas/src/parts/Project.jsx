import { habits } from "../data/content";
import { Council, EnvFile, FanOut } from "./Drawings";
import TimeDial from "./TimeDial";

export const Out = ({ href, children, about }) => (
  <a className="link" href={href} target="_blank" rel="noreferrer">{children}{about && <span className="sr-only">, {about}</span>}</a>
);

/** The words about a project. Used by the sheet on the canvas and by the list. */
export function ProjectText({ p, onHabit, fold }) {
  const shown = habits.map((h, i) => ({ ...h, i })).filter((h) => h.seenIn.includes(p.id));
  const facts = (
    <dl className="p-facts">
      <dt>The hard part</dt><dd>{p.hard}</dd>
      <dt>Built with</dt><dd>{p.stack}.</dd>
      {p.status && <><dt>Status</dt><dd>{p.status}</dd></>}
      {shown.length > 0 && onHabit && (
        <><dt>Shows a habit</dt><dd>{shown.map((h) => <button key={h.rule} type="button" className="link p-habit" onClick={() => onHabit(h.i)}>{h.rule}</button>)}</dd></>
      )}
    </dl>
  );
  return (
    <>
      <p className="p-about">{p.about}</p>
      {p.links.length > 0 && <p className="p-links">{p.links.map((l) => <Out key={l.href} href={l.href} about={p.name}>{l.label}</Out>)}</p>}
      {fold ? <details><summary>How it&rsquo;s built</summary>{facts}</details> : facts}
    </>
  );
}

export function ProjectPicture({ p, eager }) {
  return (
    <>
      {p.id === "timeshift" && <TimeDial log />}
      {p.image && <img className="shot" src={p.image.src} width={p.image.w} height={p.image.h} alt={p.image.alt} loading={eager ? "eager" : "lazy"} decoding="async" />}
      {p.id === "oracle" && <Council />}
      {p.id === "envvy" && <EnvFile />}
      {p.id === "eventping" && <FanOut />}
    </>
  );
}
