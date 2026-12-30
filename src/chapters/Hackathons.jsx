import { useEffect, useRef, useState } from "react";
import Shot from "../components/Shot";
import { hackathons, projects } from "../data/letter";
import { sound } from "../sound";

function Rosette({ big, small, tone }) {
  const petals = Array.from({ length: 18 }, (_, i) => i * 20);
  return (
    <svg className={`rosette is-${tone}`} viewBox="0 0 200 290" role="img" aria-label={`${big} ${small}`}>
      <g className="tails"><path d="M78 150L52 284L82 262L104 286L112 150Z" /><path d="M122 150L148 284L118 262L96 286L88 150Z" /></g>
      <g className="petals">{petals.map((a) => <path key={a} d="M100 100L84 12Q100 2 116 12Z" transform={`rotate(${a} 100 100)`} />)}</g>
      <circle className="ring" cx="100" cy="100" r="66" /><circle className="face" cx="100" cy="100" r="58" />
      <text className="big" x="100" y="108" textAnchor="middle">{big}</text>
      {small.split(" and ").map((t, i, all) => <text key={t} className="small" x="100" y={130 + i * 15} textAnchor="middle">{i ? `and ${t}` : t}{all.length > 2 && ""}</text>)}
    </svg>
  );
}

/** Everybody who entered, one dot each, and the one that was us. They arrive as you scroll to them. */
function Crowd({ n }) {
  const el = useRef(null);
  useEffect(() => {
    const c = el.current, g = c.getContext("2d");
    let raf = 0, shown = 0, w = 0;
    const paint = (k) => {
      const W = c.clientWidth, H = c.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
      c.width = W * d; c.height = H * d; w = W;
      g.scale(d, d);
      const cols = Math.ceil(Math.sqrt((n * W) / H)), rows = Math.ceil(n / cols), sx = W / cols, sy = H / rows, r = Math.min(sx, sy) * 0.27;
      const us = Math.floor(rows * 0.44) * cols + Math.floor(cols * 0.68);
      g.fillStyle = "#edf5e2";
      for (let i = 0; i < n; i++) {
        const cx = i % cols, cy = (i - cx) / cols, far = Math.hypot(cx - cols / 2, (cy - rows / 2) * 1.4) / (cols * 0.62);
        const a = Math.min(1, Math.max(0, k * 1.6 - far));
        if (!a || i === us) continue;
        g.globalAlpha = a * (0.32 + ((i * 7919) % 97) / 260);
        g.fillRect((cx + 0.5) * sx - r, (cy + 0.5) * sy - r, r * 2, r * 2);
      }
      const x = ((us % cols) + 0.5) * sx, y = (Math.floor(us / cols) + 0.5) * sy, glow = Math.max(0, k * 2 - 1);
      g.globalAlpha = 0.28 * glow; g.fillStyle = "#f5c978"; g.beginPath(); g.arc(x, y, 26 * glow, 0, 7); g.fill();
      g.globalAlpha = glow; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (calm) { shown = 1; return paint(1); }
      const t0 = performance.now();
      const step = (t) => { shown = Math.min(1, (t - t0) / 1900); paint(shown); if (shown < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }, { rootMargin: "0px 0px -22% 0px" });
    io.observe(c);
    const ro = new ResizeObserver(() => { if (shown === 1 && c.clientWidth !== w) paint(1); });
    ro.observe(c);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [n]);
  return <canvas ref={el} className="crowd" role="img" aria-label={`${n.toLocaleString("en")} dots, one for each participant. One of them is lit.`} />;
}

/** What there is to show for it. */
function Trophy({ h, p }) {
  if (h.prizes) return <div className="rosettes">{h.prizes.map(([a, b], i) => <Rosette key={a} big={a} small={b} tone={i ? "sky" : "red"} />)}</div>;
  if (h.crowd) return <Crowd n={h.crowd} />;
  if (h.short) return <p className="missed-by"><span aria-hidden="true" /><b>{h.short}</b><small>points short</small></p>;
  return <div className="entry"><Shot image={p.image} eager /></div>;
}

/** Five passes on a rail. Take one, and it tells you how that one went. */
export default function Hackathons({ open }) {
  const [n, setN] = useState(0);
  const tabs = useRef([]), h = hackathons[n], p = projects.find((x) => x.id === h.id), site = p.links.find((l) => !l.href.includes("github.com"));
  const panel = useRef(null), chosen = useRef(false);
  const take = (i) => { chosen.current = true; setN(i); sound.cue("tap"); };
  // Bring the story into view if the pass was taken from further up.
  useEffect(() => {
    if (!chosen.current) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", tab = tabs.current[n];
    tab.parentElement.scrollTo({ left: tab.offsetLeft - (tab.parentElement.clientWidth - tab.offsetWidth) / 2, behavior });
    panel.current.scrollIntoView({ block: "nearest", behavior });
  }, [n]);
  const key = (e) => {
    const to = { ArrowRight: n + 1, ArrowLeft: n - 1, Home: 0, End: hackathons.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = (to + hackathons.length) % hackathons.length;
    take(i);
    tabs.current[i].focus();
  };
  return (
    <section id="hackathons" className="air" data-air="3" data-time="3.8" aria-labelledby="hack-title">
      <div className="wrap">
        <header className="air-head">
          <h2 id="hack-title">Hackathons</h2>
          <p className="lead">I&rsquo;ve led them, and I&rsquo;ve entered them. Take a pass off the rail to see how each one went.</p>
        </header>
        <div className="rail" role="tablist" aria-label="Hackathons" onKeyDown={key}>
          {hackathons.map((x, i) => (
            <button key={x.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`pass-${x.id}`} aria-selected={i === n} aria-controls="hack-panel" tabIndex={i === n ? 0 : -1}
              className={`lanyard is-${x.id}`} style={{ "--i": i }} onClick={() => take(i)}>
              <span className="strap" aria-hidden="true" />
              <span className="lanyard-card">
                <span className="lanyard-face" aria-hidden="true"><img src={projects.find((q) => q.id === x.id).image.src} alt="" loading="lazy" decoding="async" /></span>
                <b>{x.name}</b>
                <span className="lanyard-tag">{x.tag}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="hack-panel" id="hack-panel" ref={panel} role="tabpanel" aria-labelledby={`pass-${h.id}`} key={h.id}>
          <div className="trophy"><Trophy h={h} p={p} /></div>
          <div className="hack-words">
            <h3>{h.name}</h3>
            <p className="hack-event">{[h.event, h.year].filter(Boolean).join(", ")}</p>
            <p>{h.about}</p>
            {p.stack && <p className="hack-stack">{p.stack}</p>}
            <div className="hack-links">
              <button type="button" className="open" onClick={() => open(h.id)}>Open {h.name}</button>
              {site && <a className="link" href={site.href} target="_blank" rel="noreferrer">{site.label}</a>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
