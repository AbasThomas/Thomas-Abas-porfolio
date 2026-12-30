import { useState } from "react";
import { person } from "../data/content";

const EMAILJS = { service: "service_79b0nyj", template: "template_17us8im", key: "pn-Bw_mS1_QQdofuV" };

export default function WriteForm() {
  const [state, setState] = useState("idle"); // idle | sending | sent | failed
  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState("sending");
    try {
      const { default: emailjs } = await import("@emailjs/browser");
      await emailjs.send(EMAILJS.service, EMAILJS.template,
        { from_name: data.name, to_name: "Abas", from_email: data.email, to_email: person.email, message: data.message }, EMAILJS.key);
      form.reset();
      setState("sent");
    } catch (error) {
      console.error(error);
      setState("failed");
    }
  };
  return (
    <form className="write" onSubmit={submit} aria-label="Write to Thomas" data-still>
      <label>Your name<input name="name" type="text" autoComplete="name" required /></label>
      <label>Your email<input name="email" type="email" autoComplete="email" required /></label>
      <label>What are you building?<textarea name="message" rows="3" required /></label>
      <button type="submit" className="solid" disabled={state === "sending"}>{state === "sending" ? "Sending" : "Send message"}</button>
      <p role="status">
        {state === "sent" && "Sent. I’ll reply by email."}
        {state === "failed" && "That didn’t send. Use the email address above and it will reach me."}
      </p>
    </form>
  );
}
