import { useEffect, useRef, useState } from "react";
import { chapters, person, socials } from "../data/letter";
import SoundToggle from "./SoundToggle";
import { sound } from "../sound";

/** Chapter list drawn as a postal route: a line, its stops, and where you are. On small screens it is a slip of paper kept at the right edge. */
export default function Route({ onGo, open: show }) {
  const root = useRef(null);
  const toggle = useRef(null);
  const slip = useRef(null);
  const drag = useRef(null);
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      const tops = chapters.map((c) => document.getElementById(c.id).getBoundingClientRect().top - (c.id === "arrival" ? mid : 0));
      let at = 0;
      for (let i = 0; i < tops.length; i++) if (tops[i] <= mid) at = i;
      const next = tops[at + 1];
      const part = next === undefined ? 0 : (mid - tops[at]) / (next - tops[at]);
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      root.current.style.setProperty("--at", end ? chapters.length - 1 : at + Math.min(1, Math.max(0, part)));
      setCurrent(at);
    };
    const on = () => { raf ||= requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  const heard = useRef(0);
  useEffect(() => {
    if (heard.current !== current) sound.chapter(current);
    heard.current = current;
  }, [current]);

  useEffect(() => {
    if (!open) return;
    const key = (e) => {
      if (e.key === "Escape") { setOpen(false); toggle.current.focus(); }
      if (e.key !== "Tab" || getComputedStyle(slip.current).position !== "fixed") return;
      // Tab goes round the menu and its button.
      const all = [toggle.current, ...slip.current.querySelectorAll("a, button")];
      const at = all.indexOf(document.activeElement);
      e.preventDefault();
      all[(at + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus();
    };
    const away = (e) => !root.current.contains(e.target) && setOpen(false);
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", away);
    };
  }, [open]);

  // The slip can be pushed back to the edge with a thumb.
  const pull = {
    onTouchStart: (e) => { const t = e.touches[0]; drag.current = { x: t.clientX, y: t.clientY, dx: 0, on: false }; },
    onTouchMove: (e) => {
      const d = drag.current, t = e.touches[0];
      if (!d) return;
      const dx = t.clientX - d.x, dy = t.clientY - d.y;
      if (!d.on && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
      if (!d.on && dx < 10) return;
      d.on = true;
      d.dx = Math.max(0, dx);
      slip.current.style.transition = "none";
      slip.current.style.transform = `translateX(${d.dx}px)`;
    },
    onTouchEnd: () => letGo(drag.current?.dx > 70),
    onTouchCancel: () => letGo(false),
  };
  const letGo = (shut) => {
    slip.current.style.transition = slip.current.style.transform = "";
    drag.current = null;
    if (shut) setOpen(false);
  };

  return (
    <header className={`route ${open ? "is-open" : ""} ${current === 0 ? "" : "is-quiet"}`} ref={root}>
      <a className="route-name" href="#arrival" onClick={(e) => onGo(e, "arrival")}>{person.name}</a>
      <button type="button" className="route-toggle" ref={toggle} aria-expanded={open} aria-controls="chapters" onClick={() => setOpen((v) => !v)}>
        {open ? "Close" : chapters[current].label}<i aria-hidden="true" />
      </button>
      <div className="route-dim" aria-hidden="true" onClick={() => setOpen(false)} />
      <nav id="chapters" aria-label="Chapters" ref={slip} {...pull}>
        <p className="route-ask hand" aria-hidden="true">Where to?</p>
        <ol>
          {chapters.map((c, i) => (
            <li key={c.id} className={i < current ? "is-past" : undefined}>
              <a href={`#${c.id}`} aria-current={i === current ? "true" : undefined} onClick={(e) => { setOpen(false); onGo(e, c.id); }}>
                {c.label}
              </a>
            </li>
          ))}
        </ol>
        <div className="route-links">
          {[["short", "Short version"], ["all-projects", "All projects"]].map(([id, text]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); setOpen(false); show(id); }}>{text}</a>)}
          <a href={socials[0].href} target="_blank" rel="noreferrer">GitHub</a>
          <a href={person.resume} download={person.resumeName}>Résumé</a>
          <a href={`mailto:${person.email}`}>Email</a>
          <SoundToggle on="Sound on" off="Sound off" />
        </div>
      </nav>
      <span className="route-line" aria-hidden="true" />
    </header>
  );
}
