import { memo } from "react";
import { experiments, habits, person, record, socials, toolbox, work } from "../data/content";
import { EnvFile, FanOut } from "../parts/Drawings";
import { Out } from "../parts/Project";
import Seed from "../parts/Seed";
import TimeDial from "../parts/TimeDial";
import WriteForm from "../parts/WriteForm";
import { isTall, regions } from "./layout";

const at = (r) => ({ left: r.x, top: r.y, width: r.w, height: r.h });
const project = Object.fromEntries(work.map((p) => [p.id, p]));

function Title({ id, go }) {
  const r = regions.find((x) => x.id === id);
  return <h2 id={`c-${id}`} className="title"><button type="button" onClick={() => go(id)}>{r.title}</button></h2>;
}

/** A project as it hangs on the canvas. The whole thing is one button. */
function Hung({ id, o, open, lit, children, className = "" }) {
  const p = project[id];
  return (
    <article className={`hung hung-${id} ${className}`} style={{ ...at(o[id]), height: "auto" }} data-project={id}
      onPointerEnter={() => lit(id)} onPointerLeave={() => lit(null)} onFocus={() => lit(id)} onBlur={() => lit(null)}>
      {children}
      <h3><button type="button" className="hung-open" onClick={() => open(id)}>{p.name}</button></h3>
      <p className="fine">{p.line}</p>
    </article>
  );
}
const Shot = ({ id }) => {
  const { image } = project[id];
  return <img className="shot" src={image.src} width={image.w} height={image.h} alt={image.alt} decoding="async" draggable="false" />;
};

function Wide({ layout, go, open, lit }) {
  const o = layout.objects;
  return (
    <>
      <section data-region="hello" aria-labelledby="c-hello">
        <img className="portrait" style={at(o.portrait)} src="/thomas.webp" width="660" height="840" alt="Illustrated portrait of Thomas in a green hat and glasses" draggable="false" />
        <div className="intro" style={at(o.intro)}>
          <h1 id="c-hello">I&rsquo;m Thomas Abas, a software engineer in Nigeria.</h1>
          <p>I build software, explore interesting ideas, and enjoy turning complex problems into things that work.</p>
        </div>
      </section>

      <section data-region="work" aria-labelledby="c-work">
        <div className="obj" style={at(o.workTitle)}><Title id="work" go={go} /></div>
        <Hung id="oracle" {...{ o, open, lit }}><Shot id="oracle" /></Hung>
        <Hung id="timeshift" {...{ o, open, lit }}><TimeDial /></Hung>
        <Hung id="passmark" {...{ o, open, lit }}><Shot id="passmark" /></Hung>
        <Hung id="envvy" {...{ o, open, lit }}><EnvFile /></Hung>
        <Hung id="eventping" {...{ o, open, lit }}><FanOut /></Hung>
        <Hung id="talentforge" {...{ o, open, lit }}><Shot id="talentforge" /></Hung>
      </section>

      <section data-region="about" aria-labelledby="c-about">
        <div className="obj about" style={at(o.about)}>
          <Title id="about" go={go} />
          <p>I taught myself to program, and for more than five years I&rsquo;ve built across the whole stack: interfaces, backend systems, cloud, and lately AI agents and tools for other developers.</p>
          <p>I founded Passmark, and I&rsquo;ve led teams of four to sixteen people. I like problems where the hard part isn&rsquo;t obvious until you&rsquo;re inside it.</p>
          <ul className="record">{record.map((r) => <li key={r.where}><span>{r.when}</span> {r.what}, {r.where}</li>)}</ul>
          <p className="tools">{toolbox}</p>
          <a className="link" href={person.resume} download={person.resumeName}>Download my résumé</a>
          <p className="secret">You zoomed all the way in here. Thank you for looking closely.</p>
        </div>
      </section>

      <section data-region="how" aria-labelledby="c-how">
        <div className="obj how" style={at(o.habits)}>
          <Title id="how" go={go} />
          <ul className="habits">
            {habits.map((h, i) => <li key={h.rule} id={`habit-${i}`} tabIndex={-1} onPointerEnter={() => lit(h.seenIn.join(" "))} onPointerLeave={() => lit(null)}><p className="habit">{h.rule}</p><p className="fine">{h.proof}</p></li>)}
          </ul>
        </div>
        <div className="obj" style={at(o.seed)}><Seed /></div>
      </section>

      <section data-region="odds" aria-labelledby="c-odds">
        <div className="obj odds" style={at(o.odds)}>
          <Title id="odds" go={go} />
          <ul>
            {experiments.map((e) => (
              <li key={e.name}><h3>{e.name}</h3><p className="fine">{e.about} {e.href && <Out href={e.href} about={e.name}>{e.action}</Out>}</p></li>
            ))}
          </ul>
        </div>
        <div className="obj curious" style={at(o.curious)}>
          <p>Right now I&rsquo;m curious about agents that talk to each other <em>out loud</em>.</p>
          <p className="fine">Each of ORACLE&rsquo;s has its own voice.</p>
        </div>
      </section>

      <section data-region="contact" aria-labelledby="c-contact">
        <div className="obj contact" style={at(o.contact)}>
          <Title id="contact" go={go} />
          <p>Have a hard problem, a job, or an idea that won&rsquo;t leave you alone? I&rsquo;d like to hear it.</p>
          <a className="link mail" href={`mailto:${person.email}`}>{person.email}</a>
          <ul className="socials">{socials.map((s) => <li key={s.name}><Out href={s.href}>{s.name}</Out></li>)}</ul>
          <WriteForm />
        </div>
      </section>
    </>
  );
}

const inside = {
  hello: "Who is writing", how: `${habits.length} habits`, odds: `${experiments.length} experiments`,
  work: `${work.length} projects`, about: "Record, résumé", contact: "Write to me",
};
/** Phones and upright tablets get landmarks. Choosing one flies there and opens the list at that place. */
function Tall({ layout, go }) {
  const l = layout.letters;
  return (
    <>
      <img className="portrait" style={at({ x: 120, y: 660, w: 470, h: 598 })} src="/thomas.webp" width="660" height="840" alt="" draggable="false" />
      <div className="mark-shots" style={at({ x: 1100, y: 2130, w: 1280, h: 700 })}>
        <img className="shot" src={project.oracle.image.src} width="1600" height="823" alt="" draggable="false" />
        <img className="shot" src={project.passmark.image.src} width="1600" height="785" alt="" draggable="false" />
      </div>
      {regions.map((r) => (
        <button key={r.id} type="button" className="mark" style={{ ...at(layout.frames[r.id]) }} data-region={r.id} onClick={() => go(r.id)}>
          <span style={{ left: Math.max(l[r.id].x, 120) - layout.frames[r.id].x, top: l[r.id].y - layout.frames[r.id].y + 44 }}>{r.title}<small>{inside[r.id]}</small></span>
        </button>
      ))}
    </>
  );
}

export default memo(function Objects(props) {
  return isTall(props.layout) ? <Tall {...props} /> : <Wide {...props} />;
});
