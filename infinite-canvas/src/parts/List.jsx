import { experiments, habits, person, record, socials, toolbox, work } from "../data/content";
import { Out, ProjectPicture, ProjectText } from "./Project";
import Seed from "./Seed";
import WriteForm from "./WriteForm";

/** The same portfolio as a plain page. It is what phones read, what search engines read,
    and what anyone can choose if they would rather scroll than explore. */
export default function List() {
  return (
    <div className="list-in">
      <section id="l-hello">
        <img className="portrait" src="/thomas.webp" width="660" height="840" alt="Illustrated portrait of Thomas in a green hat and glasses" />
        <h1 tabIndex={-1}>I&rsquo;m Thomas Abas, a software engineer in Nigeria.</h1>
        <p className="lede">I build software, explore interesting ideas, and enjoy turning complex problems into things that work.</p>
      </section>
      <section id="l-work">
        <h2 tabIndex={-1} data-letter="m">My work</h2>
        <ul className="jump">{work.map((p) => <li key={p.id}><a href={`#list/${p.id}`}>{p.name}<span>{p.line}</span></a></li>)}</ul>
        {work.map((p) => (
          <article key={p.id} id={`l-${p.id}`}>
            <h3 tabIndex={-1}>{p.name}</h3>
            <p className="p-line">{p.line}</p>
            <ProjectPicture p={p} />
            <ProjectText p={p} fold />
          </article>
        ))}
      </section>
      <section id="l-about">
        <h2 tabIndex={-1} data-letter="a">About me</h2>
        <p className="lede">I taught myself to program, and for more than five years I&rsquo;ve built across the whole stack: interfaces, backend systems, cloud, and lately AI agents and tools for other developers.</p>
        <p>I founded Passmark, and I&rsquo;ve led teams of four to sixteen people. I like problems where the hard part isn&rsquo;t obvious until you&rsquo;re inside it.</p>
        <ul className="record">{record.map((r) => <li key={r.where}><span>{r.when}</span> <b>{r.what}, {r.where}</b></li>)}</ul>
        <p className="tools">{toolbox}</p>
        <a className="link" href={person.resume} download={person.resumeName}>Download my résumé</a>
      </section>
      <section id="l-how">
        <h2 tabIndex={-1} data-letter="h">How I build</h2>
        <ul className="habits">{habits.map((h) => <li key={h.rule}><p className="habit">{h.rule}</p><p>{h.proof}</p></li>)}</ul>
        <Seed />
      </section>
      <section id="l-odds">
        <h2 tabIndex={-1} data-letter="o">Odds and ends</h2>
        <ul className="odds-list">
          {experiments.map((e) => <li key={e.name}><h3>{e.name}</h3><p>{e.about} {e.href && <Out href={e.href} about={e.name}>{e.action}</Out>}</p></li>)}
        </ul>
        <p className="lede">Right now I&rsquo;m curious about agents that talk to each other out loud. Each of ORACLE&rsquo;s has its own voice.</p>
      </section>
      <section id="l-contact">
        <h2 tabIndex={-1} data-letter="s">Say hello</h2>
        <p className="lede">Have a hard problem, a job, or an idea that won&rsquo;t leave you alone? I&rsquo;d like to hear it.</p>
        <p><a className="link mail" href={`mailto:${person.email}`}>{person.email}</a></p>
        <ul className="socials">{socials.map((s) => <li key={s.name}><Out href={s.href}>{s.name}</Out></li>)}</ul>
        <WriteForm />
      </section>
    </div>
  );
}
