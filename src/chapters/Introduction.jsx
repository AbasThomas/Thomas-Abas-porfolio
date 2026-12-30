import Clipped from "../components/Clipped";
import Highlighter from "../components/Highlighter";
import Portrait from "../components/Portrait";
import Signature from "../components/Signature";
import { guest } from "../guest";
import { person, socials } from "../data/letter";

const date = (month) => new Date().toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric" });

export default function Introduction() {
  return (
    <div className="ink intro">
      <div className="letterhead">
        <p><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 21L37 4L25 35L18 24ZM37 4L18 24V34L22 29" /></svg>{person.name}, Nigeria</p>
        <p className="hand"><span className="date-long">{date("long")}</span><span className="date-short">{date("short")}</span></p>
      </div>
      <h2>Hello{guest.length > 0 && guest.length < 15 && ` ${guest}`}, I&rsquo;m <span className="sr-only">Thomas.</span><Signature delay={0.15} /></h2>
      <Portrait />
      <p className="lead">
        I turn interesting ideas into software that <Highlighter delay={900}>actually works</Highlighter>. The first half of
        that sentence is the fun part. The second half is the job.
      </p>
      <dl className="margin">
        <div><dt>Right now</dt><dd><Clipped org="pxxl.app" />Frontend developer</dd></div>
        <div><dt>And</dt><dd><Clipped org="AfriStay Global" />Developer and social media manager</dd></div>
        <div><dt>I write</dt><dd>Java, C, C#, TypeScript, JavaScript and Python</dd></div>
        <div><dt>My code</dt><dd><a className="link" href={socials[0].href} target="_blank" rel="noreferrer">AbasThomas on GitHub</a></dd></div>
      </dl>
      <div className="prose">
        <p>
          I started coding when I was twelve. These days I build for a living at pxxl.app
          and AfriStay Global, and after that I go home and build some more.
        </p>
        <p>
          Mostly tools for other developers. Lately I&rsquo;ve been a little too interested in the cloud, and in what happens
          when several AI agents have to talk to each other. I&rsquo;ve led hackathons, and once lost one by 2.25 points.
        </p>
        <p>
          When I&rsquo;m not coding I&rsquo;m prepping a dish, making a beat or out at an event. But you shouldn&rsquo;t take a
          letter&rsquo;s word for any of this, so I&rsquo;ll send this page ahead to the work.
        </p>
        <p className="sign"><span className="sr-only">Thomas Abas. </span><Signature full />Software engineer, builder, explorer</p>
        <p className="hand postscript">P.S. In a hurry? <a href="#short">Here&rsquo;s the short version.</a></p>
      </div>
    </div>
  );
}
