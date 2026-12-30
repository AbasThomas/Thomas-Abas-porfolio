import { useRef, useState } from "react";
import Hills from "../sky/Hills";
import { sound } from "../sound";
import { guest } from "../guest";
import { person, socials } from "../data/letter";

const EMAILJS = { service: "service_79b0nyj", template: "template_17us8im", key: "pn-Bw_mS1_QQdofuV" };

export default function Contact({ restRef, stageRef }) {
  const [state, setState] = useState("idle"); // idle | sending | sent | failed
  const [copied, setCopied] = useState(false);
  const [flying, setFlying] = useState(false);
  const [delivered, setDelivered] = useState(false);
  const [dark, setDark] = useState(false);
  const closing = useRef(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState("sending");
    try {
      const { default: emailjs } = await import("@emailjs/browser");
      await emailjs.send(
        EMAILJS.service, EMAILJS.template,
        { from_name: data.name, to_name: "Abas", from_email: data.email, to_email: person.email, message: data.message },
        EMAILJS.key,
      );
    } catch (error) {
      console.error(error);
      return setState("failed");
    }
    form.reset();
    setState("sent");
    setDelivered(false);
    const stage = stageRef.current;
    closing.current.scrollIntoView({ block: window.innerWidth < 760 ? "end" : "start", // where the mailbox is
      behavior: stage ? "smooth" : "auto" });
    if (!stage) return setDelivered(true);
    // Once the hill is back in view, the plane takes the words over.
    setTimeout(() => {
      setFlying(true);
      stage.deliver(data, closing.current.querySelector(".post"), () => { sound.home(); setFlying(false); setDelivered(true); });
    }, 1100);
  };

  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className={`closing ${flying ? "is-flying" : ""} ${delivered ? "is-delivered" : ""} ${dark ? "is-dark" : ""}`} ref={closing}>
        <div className="closing-text">
          <h2 id="contact-title">{state !== "sent" ? "Your turn." : delivered ? "It got there." : "There it goes."}</h2>
          <p className="closing-line">
            {state === "sent"
              ? delivered ? "Your letter is in the box, and I’ll write back by email." : "Your words are on their way."
              : "It’s late, it’s a long way home, and this plane shouldn’t fly back empty. Write something and it will carry it."}
          </p>
          <p className="closing-mail">
            <a className="link" href={`mailto:${person.email}`}>{person.email}</a>{" "}
            <button type="button" className="link is-quiet" onClick={copy}><span aria-live="polite">{copied ? "Copied" : "Copy"}</span></button>
          </p>
          <ul className="links">
            {socials.map((s) => <li key={s.name}><a className="link" href={s.href} target="_blank" rel="noreferrer">{s.name}</a></li>)}
          </ul>
        </div>
        <button
          type="button" className="parked" ref={restRef} aria-label="Send the paper plane round once more"
          onClick={() => stageRef.current?.launch?.("lap")}
          onPointerEnter={() => stageRef.current?.hover?.(true)}
          onPointerLeave={() => stageRef.current?.hover?.(false)}
        />
        <Hills />
        <div className="hills-over"><button type="button" className="cottage" aria-pressed={!dark} aria-label="Cottage lights" onClick={() => { sound.cue("tap"); setDark((v) => !v); }} /></div>
      </div>

      <div className="ground">
      <form className="reply" onSubmit={submit} aria-labelledby="reply-title">
        <div className="reply-side">
          <h3 id="reply-title">Write back</h3>
          <p>Whatever you write here is what the plane will carry.</p>
        </div>
        <div className="letter">
          <p className="letter-hello" aria-hidden="true">Dear Thomas,</p>
          <label className="letter-words"><span className="sr-only">Your message</span><textarea name="message" rows="5" required placeholder="write anything" /></label>
          <div className="letter-from">
            <label><span>Your name</span><input name="name" type="text" autoComplete="name" required defaultValue={guest} /></label>
            <label><span>Your email, so I can answer</span><input className="is-typed" name="email" type="email" autoComplete="email" required /></label>
          </div>
          <div className="reply-end">
            <button type="submit" className="send" disabled={state === "sending" || flying}>{state === "sending" ? "Folding it up" : "Fold it and send"}</button>
            <p role="status">
              {state === "sent" && (delivered ? "Delivered. Thank you." : "Sent. Watch the plane.")}
              {state === "failed" && "That didn’t take off, and your words are still here. Try again, or copy my email address above."}
            </p>
          </div>
        </div>
      </form>
      <footer>
        <span>{person.name}, {new Date().getFullYear()}</span>
        <a className="link is-quiet" href={person.resume} download={person.resumeName}>Résumé</a>
      </footer>
      </div>
    </section>
  );
}
