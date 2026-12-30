import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Paper from "./components/Paper";
import Route from "./components/Route";
import Introduction from "./chapters/Introduction";
import Work from "./chapters/Work";
import Experience from "./chapters/Experience";
import Habits from "./chapters/Habits";
import OffClock from "./chapters/OffClock";
import Films from "./chapters/Films";
import Hackathons from "./chapters/Hackathons";
import ProjectDetail from "./components/ProjectDetail";
import Short from "./components/Short";
import Album from "./components/Album";
import SoundToggle from "./components/SoundToggle";
import Contact from "./chapters/Contact";
import Sky from "./sky/Sky";
import { Landed } from "./landed";
import { fade } from "./fade";
import { glide } from "./glide";
import { guest } from "./guest";
import { chapters, person, projects } from "./data/letter";

/** #snapid opens a project, #all-projects the album and #short the one-page version; every other hash is a place on the letter. */
const pages = ["short", "all-projects"];
const projectIn = (hash) => (pages.includes(hash.slice(1)) ? hash.slice(1) : projects.find((p) => p.id === hash.slice(1))?.id ?? null);
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function App() {
  // "plain" is the whole letter with no choreography: for reduced motion, old
  // browsers, or if the paper fails to load. Everything is readable either way.
  const [mode, setMode] = useState(() => (calm() ? "plain" : "loading"));
  const [landed, setLanded] = useState(-1);
  const [opened, setOpened] = useState(() => projectIn(window.location.hash));
  const stage = useRef(null);
  const sheets = useRef([]);
  const hero = useRef(null);
  const rest = useRef(null);
  const sky = useRef(null);
  const left = useRef(null); // where the page was when it was covered
  const seen = useRef(null); // the project just closed, when going back to the album
  const asker = useRef(null); // whatever opened the page on top, to hand focus back to
  const refs = useRef({ sheets, hero, rest, sky }).current;

  const onReady = useCallback((ok) => setMode(ok ? "paper" : "plain"), []);

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    if (mode === "paper") return glide();
  }, [mode]);

  // Once a page has been read, the pen marks on it are printed on the paper too.
  useEffect(() => {
    if (landed < 0) return;
    const t = setTimeout(() => stage.current?.reprint(landed), 4200);
    return () => clearTimeout(t);
  }, [landed]);

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setMode(q.matches ? "plain" : "loading");
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);

  const go = useCallback((event, id) => {
    event?.preventDefault();
    const el = document.getElementById(id);
    let top = 0;
    if (id !== "arrival") {
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      // Stop where the sheet has just settled; open-air sections stop at their heading.
      const inset = el.classList.contains("sheet") ? Math.max(vh * 0.09, vh - r.width * Math.SQRT2 * 0.97) - 1 : 0;
      top = r.top + window.scrollY - inset;
    }
    const jump = () => { window.scrollTo({ top, behavior: "instant" }); stage.current?.sync(); };
    // Chapters are many screens apart, so one fades into the other.
    if (event) fade(jump);
    else jump();
    if (event) history.pushState(null, "", id === "arrival" ? window.location.pathname + window.location.search : `#${id}`);
    if (id !== "arrival") {
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
  }, []);

  /** From the stamps at the top of the route straight to a project's stop. */
  const visit = useCallback((id) => {
    const stop = document.querySelector(`[data-stop="${id}"]`);
    const jump = () => {
      const r = stop.getBoundingClientRect(), vh = window.innerHeight;
      window.scrollTo({ top: r.top + window.scrollY - Math.max(vh < 700 ? 56 : 72, (vh - r.height) / 2), behavior: "instant" });
      stage.current?.sync();
    };
    fade(jump);
    stop.querySelector("[data-open]").focus({ preventScroll: true });
  }, []);

  /** The picture you pressed grows into the project, and shrinks back when you leave. */
  const show = useCallback((id) => {
    const from = document.querySelector(".detail") ? null : document.querySelector(`[data-stop="${id}"] .print`);
    const change = () => flushSync(() => setOpened(id));
    if (!document.startViewTransition || calm()) return change();
    if (from) from.style.viewTransitionName = "picture";
    fade(() => { if (from) from.style.viewTransitionName = ""; change(); });
  }, []);
  const hide = useCallback((id) => {
    const stop = document.querySelector(`[data-stop="${id}"]`), print = stop?.querySelector(".print");
    const change = () => {
      flushSync(() => setOpened(null));
      // Going back, browsers may restore an older scroll position. Return to the one that was left.
      const y = left.current ? left.current.y : null;
      left.current = null;
      if (y !== null && Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: "instant" });
      if (!stop) return asker.current?.focus?.({ preventScroll: true });
      // Moving through several projects may have left the page behind. Bring the right stop back.
      const r = stop.getBoundingClientRect();
      if (r.bottom < 80 || r.top > window.innerHeight * 0.8) window.scrollTo({ top: r.top + window.scrollY - (window.innerHeight - r.height) / 2, behavior: "instant" });
      stop.querySelector("[data-open]").focus({ preventScroll: true });
    };
    if (!document.startViewTransition || calm()) return change();
    const t = fade(() => { change(); if (print) print.style.viewTransitionName = "picture"; });
    t.finished.catch(() => {}).finally(() => { if (print) print.style.viewTransitionName = ""; });
  }, []);
  const open = useCallback((id) => {
    const under = projectIn(window.location.hash), first = !under;
    seen.current = null;
    if (first) {
      asker.current = document.activeElement;
      left.current = { id, y: window.scrollY };
    }
    // A project opened from the album goes back to the album.
    const deeper = pages.includes(under) && !pages.includes(id);
    history[first || deeper ? "pushState" : "replaceState"]({ inside: first || deeper || history.state?.inside }, "", `#${id}`);
    show(id);
  }, [show]);
  const close = useCallback(() => {
    if (history.state?.inside) return history.back();
    history.replaceState(null, "", pages.includes(opened) ? window.location.pathname + window.location.search : "#work");
    hide(opened);
  }, [hide, opened]);

  useEffect(() => {
    const pop = () => {
      const id = projectIn(window.location.hash);
      if (id === "all-projects") seen.current = opened;
      if (id) show(id);
      else if (opened) hide(opened);
      else go(null, chapters.some((c) => c.id === window.location.hash.slice(1)) ? window.location.hash.slice(1) : "arrival");
    };
    const key = (e) => { if (e.key === "Escape" && opened) { e.preventDefault(); close(); } };
    window.addEventListener("popstate", pop);
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("popstate", pop); window.removeEventListener("keydown", key); };
  }, [opened, show, hide, close, go]);

  // Arriving on a deep link, once fonts and layout have settled.
  const arrived = useRef(false);
  useEffect(() => {
    if (mode === "loading" || arrived.current) return;
    arrived.current = true;
    const hash = window.location.hash, project = projectIn(hash);
    const el = project ? document.querySelector(`[data-stop="${project}"]`) : null;
    document.fonts.ready.then(() => {
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
      else if (chapters.some((c) => c.id === hash.slice(1))) go(null, hash.slice(1));
    });
  }, [mode, go]);

  const sheet = (i, id, Chapter) => (
    <section
      id={id} ref={(el) => { sheets.current[i] = el; }}
      className={`sheet mark-${i + 1} ${mode === "plain" || landed === i ? "is-landed" : ""}`}
    >
      <Landed.Provider value={mode === "plain" || landed === i}><Chapter /></Landed.Provider>
    </section>
  );

  return (
    <>
      <a className="skip" href="#introduction" onClick={(e) => go(e, "introduction")}>Skip to the letter</a>
      <Sky api={sky} still={mode === "plain"} />
      {mode !== "plain" && <Paper stageRef={stage} refs={refs} onLand={setLanded} onReady={onReady} />}
      <div className="page" inert={!!opened}>
        <Route onGo={go} open={open} />
        <div className="quick">
          <a href="#short" onClick={(e) => { e.preventDefault(); open("short"); }}>Short version</a>
          <a href="#all-projects" onClick={(e) => { e.preventDefault(); open("all-projects"); }}>All projects</a>
          <a href={person.resume} download={person.resumeName}>Résumé</a>
          <a href={`mailto:${person.email}`}>Email</a>
          <SoundToggle />
        </div>
        <main>
          <div className="runway run-0" id="arrival">
            <div className="arrival" ref={hero}>
              <h1><span className="sr-only">{person.name}, software engineer. </span>A letter came for you{guest && `, ${guest}`}.</h1>
              {mode === "plain" && (
                <img className="envelope" src="/paper/env-front.webp" width="1600" height="800" alt="An envelope addressed to whoever opened this tab, with Thomas's portrait on the stamp" />
              )}
              <div className="arrival-foot">
                <p key={mode} className="arrival-cue" role="status">{{ plain: "It’s open. Read on.", loading: "One moment, it’s being stamped.", paper: <><span className="for-mouse">Scroll</span><span className="for-touch">Swipe up</span> to open it.</> }[mode]}</p>
                <div className="arrival-also">
                  <a className="link" href="#short" onClick={(e) => { e.preventDefault(); open("short"); }}>Read the short version</a>
                  {mode === "paper" && <SoundToggle off="With sound" on="Sound is on" />}
                </div>
              </div>
            </div>
          </div>

          {sheet(0, "introduction", Introduction)}
          <div className="runway run-1">
            <p className="caption" data-caption data-act="1" data-from="0.17" data-to="0.52">A page on its own stays where you left it.</p>
            <p className="caption" data-caption data-act="1" data-from="0.64" data-to="0.93">Fold it right and it goes places.</p>
          </div>
          <Work open={open} visit={visit} />
          <div className="runway run-1b" />

          {sheet(1, "experience", Experience)}
          <div className="runway run-2">
            <p className="caption" data-caption data-act="2" data-from="0.15" data-to="0.42">Not every draft flies.</p>
            <p className="caption" data-caption data-act="2" data-from="0.5" data-to="0.8">I keep the ones that didn&rsquo;t.</p>
          </div>

          {sheet(2, "habits", Habits)}
          <div className="runway run-3">
            <p className="caption" data-caption data-act="3" data-from="0.2" data-to="0.7">It&rsquo;s getting late. One more fold.</p>
          </div>
          <OffClock go={go} />
          <div className="leg" data-leg />
          <Films />
          <div className="leg" data-leg />
          <Hackathons open={open} />
          <div className="runway run-4">
            <p className="caption" data-caption data-act="4" data-from="0.08" data-to="0.5">And home.</p>
          </div>
          <Contact restRef={rest} stageRef={stage} />
        </main>
      </div>
      {opened === "short" && <Short close={close} open={open} />}
      {opened === "all-projects" && <Album close={close} open={open} back={seen.current} />}
      {opened && !pages.includes(opened) && <ProjectDetail id={opened} close={close} open={open} />}
    </>
  );
}
