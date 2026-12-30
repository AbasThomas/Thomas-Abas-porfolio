import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { person, work } from "./data/content";
import List from "./parts/List";
import Search from "./parts/Search";
import Sheet from "./parts/Sheet";
import { Camera } from "./world/camera";
import Ground from "./world/Ground";
import { isTall, layoutFor, regions } from "./world/layout";
import Objects from "./world/Objects";

const GITHUB = "https://github.com/AbasThomas";
const isProject = (id) => work.some((p) => p.id === id);
const isRegion = (id) => regions.some((r) => r.id === id);
/** The address bar is the state: #work is a place, #oracle is a project, #list/about is the list. */
const read = () => {
  const [a, b] = decodeURIComponent(location.hash.slice(1)).split("/");
  if (a === "list") return { list: true, at: b || null };
  if (isProject(a)) return { region: "work", project: a };
  if (isRegion(a)) return { region: a };
  return {};
};
const viewport = () => ({ w: window.innerWidth, h: window.innerHeight });

export default function App() {
  const [vp, setVp] = useState(viewport);
  const layout = layoutFor(vp.w, vp.h), small = isTall(layout), short = vp.h < 480;
  const [asked, setPlace] = useState(read);              // where the visitor asked to be
  // On a phone, places and projects are read in the list.
  const place = useMemo(() => (small && asked.region ? { list: true, at: asked.project ?? asked.region } : asked), [small, asked]);
  const [here, setHere] = useState(null);                // where the camera actually is
  const [far, setFar] = useState(true);
  const [searching, setSearching] = useState(false);
  const [reading, setReading] = useState(null);          // the part of the list on screen

  const view = useRef(null), world = useRef(null), frameBox = useRef(null), listEl = useRef(null);
  const cam = useRef(null), now = useRef({});
  const inset = small ? { top: 60, bottom: 136 } : short ? { top: 48, bottom: 44 } : { top: 64, bottom: 64 };
  const sheetSize = { w: Math.min(1200, vp.w - 72), h: Math.min(720, vp.h - inset.top - inset.bottom - (short ? 16 : 40)) };

  const home = () => cam.current.fit(layout.home, small ? 6 : 10);
  const target = (p) => {
    if (p.project && !small) {
      const o = layout.objects[p.project];
      return { x: o.x + o.w / 2, y: o.y + o.h / 2, z: 1 };
    }
    if (p.region) return cam.current.fit(layout.frames[p.region], small ? 20 : 28, small ? 0.5 : 0.8, small ? 0 : p.region === "work" ? 0.27 : 0.36);
    return home();
  };
  now.current = { layout, small, place, here, far, target, searching };

  /** Go somewhere: change the address, and everything else follows from that. */
  const travel = useCallback((hash) => {
    const url = hash ? `#${hash}` : location.pathname + location.search;
    if ((location.hash || "") !== (hash ? `#${hash}` : "")) history.pushState(null, "", url);
    setPlace({ ...read(), n: performance.now() });
  }, []);
  const go = useCallback((id) => { if (!cam.current?.dragged) travel(now.current.small ? `list/${id}` : id); }, [travel]);
  const open = useCallback((id) => { if (!cam.current?.dragged) travel(now.current.small ? `list/${id}` : id); }, [travel]);
  const up = useCallback(() => {
    const p = now.current.place;
    travel(p.list ? "" : p.project ? "work" : "");
  }, [travel]);
  const lit = useCallback((id) => { if (world.current) world.current.dataset.lit = id ?? ""; }, []);

  useEffect(() => {
    const f = () => setPlace({ ...read(), n: performance.now() });
    const r = () => setVp(viewport());
    window.addEventListener("popstate", f);
    window.addEventListener("resize", r);
    return () => { window.removeEventListener("popstate", f); window.removeEventListener("resize", r); };
  }, []);

  useLayoutEffect(() => {
    const c = new Camera(view.current, {
      onDrag: (on) => { view.current.classList.toggle("is-dragging", on); },
      onFrame: (c) => {
        const { layout, place, small } = now.current;
        world.current.style.transform = `translate3d(${(c.vw / 2 - c.x * c.z).toFixed(2)}px, ${(c.midY - c.y * c.z).toFixed(2)}px, 0) scale(${c.z.toFixed(5)})`;
        const isFar = c.z < c.fit(layout.home, 10).z * 1.25;
        setFar(isFar);
        let near = null, best = Infinity;
        for (const r of regions) {
          const f = layout.frames[r.id];
          const dx = Math.max(f.x - c.x, 0, c.x - f.x - f.w), dy = Math.max(f.y - c.y, 0, c.y - f.y - f.h), d = Math.hypot(dx, dy);
          if (d < best) { best = d; near = r.id; }
        }
        setHere(isFar ? null : near);
        if (frameBox.current) {
          const a = c.toWorld(0, c.inset.top), b = c.toWorld(c.vw, c.vh - c.inset.bottom), s = frameBox.current;
          const x = Math.max(0, a.x), y = Math.max(0, a.y);
          s.setAttribute("x", x); s.setAttribute("y", y);
          s.setAttribute("width", Math.max(0, Math.min(layout.w, b.x) - x)); s.setAttribute("height", Math.max(0, Math.min(layout.h, b.y) - y));
        }
        // Zooming or wandering away from an open sheet puts it back.
        if (place.project && !small && !c.flying && c.arrived === place.project) {
          const o = layout.objects[place.project];
          if (c.z < 0.62 || Math.hypot(c.x - o.x - o.w / 2, c.y - o.y - o.h / 2) * c.z > Math.max(c.vw, c.vh) * 0.75) {
            c.arrived = null;
            history.replaceState(null, "", "#work");
            setPlace({ region: "work", still: true });
          }
        }
      },
    });
    cam.current = c;
    return () => { c.destroy(); cam.current = null; };
  }, []);

  // New size or a new layout: keep the visitor where they were.
  const first = useRef(true);
  useLayoutEffect(() => {
    const c = cam.current;
    c.size(vp.w, vp.h, { w: layout.w, h: layout.h, home: layout.home }, inset);
    const p = now.current.place;
    c.goTo(now.current.target(p.list && !small ? {} : { ...p, region: p.region ?? null }), { instant: true });
    c.arrived = p.project ?? null;
    first.current = false;
  }, [vp.w, vp.h, layout, small]); // eslint-disable-line react-hooks/exhaustive-deps -- inset follows small

  // A new place: fly there.
  const skip = useRef(true);
  useEffect(() => {
    if (skip.current) { skip.current = false; return; }
    const c = cam.current;
    if (place.still) return;
    if (place.list) {
      if (small && isRegion(place.at)) c.goTo(c.fit(layout.frames[place.at], 10, 0.6));
      return;
    }
    c.arrived = place.project ?? null;
    c.goTo(now.current.target(place));
  }, [place]); // eslint-disable-line react-hooks/exhaustive-deps

  // The list: arrive at the right heading.
  useEffect(() => {
    if (!place.list) return;
    const el = listEl.current, to = place.at && el.querySelector(`#l-${CSS.escape(place.at)}`);
    el.scrollTop = to ? to.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 8 : 0;
    (to || el).querySelector("h1, h2, h3")?.focus({ preventScroll: true });
  }, [place]);

  // The list says which part you are in as you scroll.
  const onRead = () => {
    const line = listEl.current.getBoundingClientRect().top + listEl.current.clientHeight * 0.4;
    let id = null;
    for (const s of listEl.current.querySelectorAll("section[id]")) if (s.getBoundingClientRect().top <= line) id = s.id.slice(2);
    setReading(id === "hello" ? null : id);
  };

  // After a sheet closes, hand the keyboard back to the project it came from.
  const was = useRef(null);
  useEffect(() => {
    if (was.current && !place.project) view.current.querySelector(`[data-project="${was.current}"] .hung-open`)?.focus({ preventScroll: true });
    was.current = place.project ?? null;
  }, [place.project]);

  const habit = (i) => {
    if (small) return travel("list/how");
    travel("how");
    requestAnimationFrame(() => {
      const el = document.getElementById(`habit-${i}`);
      el?.focus({ preventScroll: true });
    });
  };
  const choose = (g) => {
    setSearching(false);
    if (g.project) open(g.project);
    else if (g.habit !== undefined) habit(g.habit);
    else if (g.region) { if (g.region === "hello") travel(""); else go(g.region); }
    else { const a = Object.assign(document.createElement("a"), { href: g.href }); if (g.download) a.download = g.download; else if (g.href.startsWith("http")) { a.target = "_blank"; a.rel = "noreferrer"; } a.click(); }
  };

  useEffect(() => {
    const key = (e) => {
      const { searching, place } = now.current, c = cam.current;
      if (searching) return;
      const typing = e.target.closest?.("input, textarea, select");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); return setSearching(true); }
      if (e.key === "Escape") { if (place.list || place.project || place.region) { e.preventDefault(); up(); } else c.goTo(now.current.target({})); return; }
      if (typing || place.list || e.metaKey || e.ctrlKey || e.altKey) return;
      const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (arrow) { if (e.target.closest?.("[data-scroll]") && !arrow[0]) return; e.preventDefault(); c.nudge(...arrow); }
      else if (e.key === "+" || e.key === "=") c.zoomAt(c.vw / 2, c.midY, 1.5);
      else if (e.key === "-") c.zoomAt(c.vw / 2, c.midY, 1 / 1.5);
      else if (e.key === "0") travel("");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [travel, up]);

  // Tabbing through the canvas brings the camera along, so focus is never off screen.
  const onFocus = (e) => {
    if (small || !e.target.matches(":focus-visible")) return;
    const region = e.target.closest("[data-region]")?.dataset.region, c = cam.current;
    if (!region || e.target.closest(".sheet") || c.flying) return;
    view.current.scrollLeft = view.current.scrollTop = 0;
    const r = e.target.getBoundingClientRect();
    const seen = r.left >= 0 && r.top >= c.inset.top && r.right <= c.vw && r.bottom <= c.vh;
    const v = now.current.target({ region });
    if (!seen || c.z < v.z * 0.8) c.goTo(v);
  };

  // A click on open canvas: close what is open, or go to the region under the pointer.
  const under = (e) => {
    const p = cam.current.toWorld(e.clientX, e.clientY);
    return regions.find(({ id }) => { const f = layout.frames[id]; return p.x > f.x && p.x < f.x + f.w && p.y > f.y && p.y < f.y + f.h; })?.id;
  };
  const onClick = (e) => {
    if (e.target.closest("button, a, input, textarea, [data-still]")) return;
    if (place.project) return up();
    const id = under(e);
    if (id && far) go(id);
  };
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const id = now.current.far ? under(e) ?? "" : "";
    if (world.current.dataset.over !== id) world.current.dataset.over = id;
  };

  const zoom = (f) => cam.current.zoomAt(vp.w / 2, cam.current.midY, f);
  const nav = small
    ? [["", "Map"], ["work", "My work"], ["about", "About"], ["contact", "Contact"]]
    : regions.filter((r) => r.nav).map((r) => [r.id, r.nav]);
  const current = place.list ? reading : here ?? "";

  return (
    <div className={`app ${small ? "is-small" : "is-wide"} ${short ? "is-short" : ""} ${far ? "is-far" : ""} ${place.project && !small ? "has-sheet" : ""} ${place.list ? "has-list" : ""}`}>
      <header className="bar">
        <a className="who" href="#" onClick={(e) => { e.preventDefault(); travel(""); }}>{person.name}<span>Software engineer</span></a>
        <nav aria-label="Places on the canvas">
          {nav.map(([id, label]) => (
            <button key={label} type="button" aria-current={current === id && !(id === "" && place.list) ? "true" : undefined} onClick={() => (id ? go(id) : travel(""))}>{label}</button>
          ))}
        </nav>
        <p className="quick">
          {!small && <a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>}
          <a href={person.resume} download={person.resumeName}>Résumé</a>
          <a href={`mailto:${person.email}`}>Email</a>
        </p>
      </header>

      <main id="canvas" ref={view} className="view" aria-label="Canvas" inert={place.list || undefined}
        onClick={onClick} onPointerMove={onMove} onFocus={onFocus}>
        <div ref={world} className="world" style={{ width: layout.w, height: layout.h }} data-here={here ?? ""}>
          <Ground layout={layout} />
          <div className="objects" inert={(place.project && !small) || undefined}>
            <Objects layout={layout} go={go} open={open} lit={lit} />
          </div>
          {place.project && !small && (
            <Sheet key={place.project} id={place.project} from={layout.objects[place.project]} size={sheetSize} close={up} open={open} onHabit={habit} />
          )}
        </div>
      </main>

      {!place.list && (
        <div className="tools-bar">
          {!small && (
            <div className="where">
                  <svg className="mini" viewBox={`0 0 ${layout.w} ${layout.h}`} aria-hidden="true">
                    {regions.map((r) => { const l = layout.letters[r.id], f = layout.frames[r.id]; return (
                      <g key={r.id} className={here === r.id ? "is-here" : ""} onClick={() => go(r.id)}>
                        <rect className="hit" x={f.x} y={f.y} width={f.w} height={f.h} />
                        <path d={l.d} transform={`translate(${l.x} ${l.y}) scale(${l.k})`} />
                      </g>); })}
                    <rect ref={frameBox} className="frame" />
                  </svg>
              <p>{far ? "Drag to move, scroll to zoom, or choose a letter." : place.project ? "Press Esc to put it back." : regions.find((r) => r.id === here)?.title}</p>
            </div>
          )}
          <div className="controls">
            {!small && <button type="button" onClick={() => setSearching(true)}>Search <kbd>/</kbd></button>}
            {small && <button type="button" onClick={() => setSearching(true)}>Search</button>}
            <button type="button" onClick={() => travel("list")}>Read as a list</button>
            {!small && (
              <span className="zoom">
                <button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.6)}>&minus;</button>
                <button type="button" aria-label="Zoom in" onClick={() => zoom(1.6)}>+</button>
              </span>
            )}
            {!(small && far) && <button type="button" onClick={() => travel("")} disabled={far}>Whole canvas</button>}
          </div>
        </div>
      )}

      <div ref={listEl} className="list" onScroll={onRead} hidden={!place.list} role={small ? undefined : "region"} aria-label="Everything as a list">
        {place.list && !small && <button type="button" className="solid list-close" onClick={() => travel("")}>Back to the canvas</button>}
        <List />
      </div>

      {searching && <Search close={() => setSearching(false)} choose={choose} />}
    </div>
  );
}
