import Clipped from "../components/Clipped";
import ResumeTicket from "../components/ResumeTicket";
import { education, experience } from "../data/letter";

const Years = ({ r }) => <p className="role-when"><span>{r.from}</span><i aria-hidden="true" /><span className="sr-only"> to </span><span>{r.to}</span></p>;

export default function Experience() {
  return (
    <div className="ink log">
      <h2>Professional work</h2>
      <ol className="roles">
        {experience.map((e) => (
          <li key={e.org} className="role">
            <Years r={e.roles[0]} />
            <div className="role-card"><Clipped org={e.org} /></div>
            <div className="role-what">
              <h3>{e.href ? <a href={e.href} target="_blank" rel="noreferrer">{e.org}</a> : e.org}</h3>
              <ul className="role-titles">{e.roles.map((r) => <li key={r.role} className="role-title">{r.role}{e.roles.length > 1 && <span>{r.from} to {r.to}</span>}</li>)}</ul>
              {e.about && <p className="role-about">{e.about}</p>}
              {e.duties && (
                <div className="role-more">
                  <div><h4>Responsibilities</h4><p>{e.duties}</p></div>
                  <div><h4>Contributions</h4>{e.did.map((d) => <p key={d}>{d}</p>)}</div>
                </div>
              )}
            </div>
          </li>
        ))}
        <li className="role is-first">
          <p className="role-when"><span>Age 12</span></p>
          <div className="role-what"><h3>Started coding</h3><p className="role-about">It hasn’t stopped since.</p></div>
        </li>
      </ol>
      <p className="study"><span>Also</span>{education.what}, {education.where}, {education.when}.</p>
      <ResumeTicket />
    </div>
  );
}
