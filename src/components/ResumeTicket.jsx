import { useRef, useState } from "react";
import { person } from "../data/letter";

/**
 * The résumé, as something you tear off and keep. The file is fetched first,
 * so "downloaded" is only ever said when it is true.
 */
export default function ResumeTicket() {
  const [state, setState] = useState("idle"); // idle | busy | done | failed
  const timer = useRef(0);
  const take = async (e) => {
    e.preventDefault();
    if (state === "busy") return;
    clearTimeout(timer.current);
    setState("busy");
    try {
      const res = await fetch(person.resume);
      if (!res.ok) throw new Error(`Résumé: ${res.status}`);
      const file = await res.blob();
      if (!/pdf/.test(file.type) && (await file.slice(0, 4).text()) !== "%PDF") throw new Error("Résumé: not a PDF");
      const url = URL.createObjectURL(file);
      Object.assign(document.createElement("a"), { href: url, download: person.resumeName }).click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setState("done");
      timer.current = setTimeout(() => setState("idle"), 6000);
    } catch (error) {
      console.warn(error);
      setState("failed");
    }
  };
  return (
    <div className={`ticket is-${state}`}>
      <a className="ticket-in" href={person.resume} download={person.resumeName} onClick={take}>
        <span className="ticket-body">
          <img src="/assets/resume.webp" width="440" height="623" alt="" loading="lazy" />
          <span>
            <b>My résumé</b>
            <small>One page, PDF.</small>
          </span>
        </span>
        <span className="ticket-stub">
          <svg viewBox="0 0 40 40" aria-hidden="true"><path className="shaft" d="M20 5V26" /><path className="shaft" d="M11 18L20 27L29 18" /><path className="tick" d="M10 20L17.500 27.500L31 12" /><path d="M7 34H33" /></svg>
          <span>{{ idle: "Download", busy: "One second", done: "Yours", failed: "Try again" }[state]}</span>
        </span>
      </a>
      <p role="status">
        {state === "done" && "Downloaded. Thank you for taking a copy."}
        {state === "failed" && <>That didn&rsquo;t come through. <a className="link" href={person.resume} target="_blank" rel="noreferrer">Open it in a new tab</a> instead.</>}
      </p>
    </div>
  );
}
