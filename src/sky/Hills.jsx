import { useEffect, useRef } from "react";

/*
 * Cut-paper hills at the end of the route, with one house still awake.
 * Two drawings lie on top of each other: the hills and the house hold still,
 * and the grass, which moves, is kept apart so that only it is redrawn.
 */
const FRONT = [[0, 404], [260, 356], [500, 366], [800, 396], [1100, 426], [1340, 372], [1600, 392]];
const MID = [[0, 366], [200, 324], [430, 322], [650, 344], [870, 366], [1000, 306], [1190, 288], [1390, 270], [1490, 270], [1600, 290]];
const curve = (p) => {
  let d = `M${p[0]}`;
  for (let i = 1; i < p.length; i += 3) d += `C${p[i]} ${p[i + 1]} ${p[i + 2] ?? p[i + 1]}`;
  return d;
};
const height = (p, x) => {
  for (let i = 0; i + 3 < p.length; i += 3) {
    const [a, b, c, e] = p.slice(i, i + 4);
    if (x > e[0] && i + 6 < p.length) continue;
    let lo = 0, hi = 1;
    const at = (t, k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * e[k];
    for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; if (at(m, 0) < x) lo = m; else hi = m; }
    return at(lo, 1);
  }
};
const rand = (n) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };

/** One blade: wide at the root, bent at the tip. */
const blade = (x, y, h, bend, w) =>
  `M${(x - w).toFixed(1)} ${y.toFixed(1)}Q${(x - w * 0.4 + bend * 0.25).toFixed(1)} ${(y - h * 0.55).toFixed(1)} ${(x + bend).toFixed(1)} ${(y - h).toFixed(1)}Q${(x + w * 0.7 + bend * 0.3).toFixed(1)} ${(y - h * 0.5).toFixed(1)} ${(x + w).toFixed(1)} ${y.toFixed(1)}Z`;
/** Tufts along a ridge. Each one sways on its own, a moment after its neighbour. */
const meadow = (ridge, { from, to, step, tall, sink, seed, each, skip = () => false }) => {
  const out = [];
  for (let x = from, i = 0; x < to; x += step, i++) {
    if (skip(x)) continue;
    const r = (k) => rand(seed + i * 7.3 + k), tones = ["", "", ""];
    for (let b = 0; b < each; b++) {
      const bx = x + (r(b) - 0.5) * step * 1.7, h = tall * (0.45 + r(b + 20) * 0.75);
      tones[b % 3] += blade(bx, height(ridge, Math.max(1, Math.min(1599, bx))) + sink * (0.6 + r(b + 40)), h, (r(b + 60) - 0.38) * h * 0.7, 1.5 + r(b + 80) * 1.5);
    }
    out.push({ x, y: height(ridge, x) + sink, tones, late: -((x / 1600) * 3.4 + r(3) * 0.5), flower: r(5) > 0.7 ? { x: x + (r(6) - 0.5) * step, h: tall * (0.8 + r(7) * 0.35), kind: r(8) > 0.5 ? "a" : "b" } : null });
  }
  return out;
};
const far = meadow(MID, { from: 20, to: 1600, step: 46, tall: 15, sink: 3, seed: 3, each: 9, skip: (x) => x > 1120 && x < 1560 });
const near = meadow(FRONT, { from: 0, to: 1610, step: 36, tall: 44, sink: 9, seed: 11, each: 15 });
const FLIES = [[930, 330], [1085, 262], [610, 318], [1475, 330], [1010, 372], [360, 352]];

const Pine = ({ x, y, s = 1 }) => (
  <g className="pine" transform={`translate(${x} ${y}) scale(${s})`}><path d="M-3 0H3V-14H-3Z" /><path d="M-24 -10Q0 -18 24 -10L0 -48Z" /><path d="M-19 -32Q0 -39 19 -32L0 -68Z" /><path d="M-13 -54Q0 -60 13 -54L0 -88Z" /></g>
);
const Tuft = ({ t, flowers }) => (
  <g className="tuft" data-x={t.x} style={{ transformOrigin: `${t.x}px ${t.y}px` }}>
    <g style={{ transformOrigin: `${t.x}px ${t.y}px`, animationDelay: `${t.late.toFixed(2)}s` }}>
      {t.tones.map((d, i) => <path key={i} className={`g${i}`} d={d} />)}
      {flowers && t.flower && (
        <g className={`bloom is-${t.flower.kind}`} transform={`translate(${t.flower.x.toFixed(1)} ${(t.y - t.flower.h).toFixed(1)})`}>
          <path className="stalk" d={`M0 0Q2 ${(t.flower.h * 0.5).toFixed(1)} -1 ${t.flower.h.toFixed(1)}`} />
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-4.200" rx="2.700" ry="4.200" transform={`rotate(${a})`} />)}<circle r="2" />
        </g>
      )}
    </g>
  </g>
);

export default function Hills() {
  const grass = useRef(null);

  // The grass only moves while it can be seen, and leans away from the pointer.
  useEffect(() => {
    const el = grass.current, box = el.closest(".closing");
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-awake", e.isIntersecting));
    io.observe(el);
    const tufts = [...el.querySelectorAll(".tuft")].map((n) => ({ n, x: +n.dataset.x, now: 0 }));
    let raf = 0, last = 0, speed = 0, px = 0;
    const lean = () => {
      raf = 0;
      for (const t of tufts) {
        const near = Math.max(0, 1 - Math.abs(t.x - px) / 150), to = Math.round(near * near * Math.max(-26, Math.min(26, speed)) * 10) / 10;
        if (to !== t.now) { t.now = to; t.n.style.transform = to ? `skewX(${-to}deg)` : ""; }
      }
    };
    let rest = 0;
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect(), k = Math.max(r.width / 1600, r.height / 520);
      const inside = e.clientY > r.top + r.height * 0.45;
      px = 800 + (e.clientX - r.left - r.width / 2) / k;
      speed = inside ? (e.clientX - last) * 1.6 : 0;
      last = e.clientX;
      if (!raf) raf = requestAnimationFrame(lean);
      clearTimeout(rest);
      rest = setTimeout(() => { speed = 0; lean(); }, 90);
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) box.addEventListener("pointermove", move, { passive: true });
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(rest); box.removeEventListener("pointermove", move); };
  }, []);

  return (
    <>
      <svg className="hills" viewBox="0 0 1600 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <radialGradient id="glow"><stop offset="0" stopColor="#f7cf86" stopOpacity="0.6" /><stop offset="0.45" stopColor="#f5c978" stopOpacity="0.2" /><stop offset="1" stopColor="#f5c978" stopOpacity="0" /></radialGradient>
          <linearGradient id="lane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9d9a4" /><stop offset="0.55" stopColor="#8fa67f" /><stop offset="1" stopColor="#4e7a62" /></linearGradient>
        </defs>
        <path className="h4" d="M0 262C140 196 300 188 470 236S770 300 960 224 1360 150 1600 214V520H0Z" />
        <g className="is-far"><Pine x={318} y={214} s={0.5} /><Pine x={346} y={216} s={0.66} /><Pine x={378} y={218} s={0.5} /><Pine x={820} y={264} s={0.46} /><Pine x={844} y={260} s={0.6} /></g>
        <path className="h3" d="M0 304C200 238 380 262 560 300S900 330 1080 262 1440 206 1600 246V520H0Z" />
        <g className="is-mid"><Pine x={92} y={286} s={0.9} /><Pine x={136} y={280} s={1.15} /><Pine x={1500} y={246} s={1.3} /><Pine x={1548} y={252} s={0.95} /><Pine x={1112} y={264} s={0.8} /></g>
        <path className="h2" d={`${curve(MID)}V520H0Z`} />

        <g transform="translate(1168 304) scale(1.18)">
          <ellipse className="glow" cx="110" cy="-26" rx="230" ry="118" fill="url(#glow)" />
          <path className="lane" fill="url(#lane)" d="M33 0H53C60 16 46 26 22 36S-44 60 -58 104H-112C-92 58 -52 42 -14 30S34 12 33 0Z" />
          <g className="fence"><path d="M222 -8L306 -12M222 -19L306 -23" /><path d="M228 2V-26M246 1V-27M264 0V-28M282 -1V-29M300 -2V-30" /></g>
          <path className="side" d="M84 0V-66H214V0Z" /><path className="wall" d="M0 0V-62L42 -112L84 -62V0Z" />
          <path className="chimney" d="M140 -112V-150H160V-104Z" /><path className="cap" d="M136 -156H164V-148H136Z" />
          <path className="eave" d="M84 -66H214V-54H90Z" />
          <path className="roof" d="M42 -122H176L226 -58H92Z" /><path className="tiles" d="M53 -108H187M65 -92H199M78 -75H213" />
          <path className="barge" d="M42 -122L92 -58L84 -54L42 -108L0 -54L-9 -59Z" />
          <circle className="lit" cx="42" cy="-74" r="8" /><path className="pane" d="M34 -74H50M42 -82V-66" />
          <path className="door" d="M30 0V-32A13 13 0 0 1 56 -32V0Z" /><path className="lit" d="M36 -30A7 7 0 0 1 50 -30V-24H36Z" /><circle className="knob" cx="51" cy="-14" r="1.600" /><path className="step" d="M25 0H61V4H25Z" />
          {[104, 160].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}><path className="shutter" d="M-7 -46H0V-16H-7ZM28 -46H35V-16H28Z" /><path className="lit" d="M0 -46H28V-16H0Z" /><path className="pane" d="M14 -46V-16M0 -31H28" /><path className="sill" d="M-9 -16H37V-12H-9Z" /></g>
          ))}
        </g>

        <path className="h1" d={`${curve(FRONT)}V521H0Z`} />
      </svg>

      <svg className="hills is-grass" ref={grass} viewBox="0 0 1600 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <g className="smoke" transform="translate(1345 118)">{[0, 1, 2].map((i) => <path key={i} style={{ animationDelay: `${-i * 2.6}s` }} d="M0 0C-9 -10 9 -18 0 -30S10 -48 2 -60" />)}</g>
        <g className="far">{far.map((t) => <Tuft key={t.x} t={t} />)}</g>
        <g className="post" transform={`translate(1062 ${(height(FRONT, 1062) + 12).toFixed(0)}) rotate(-3)`}>
          <path className="pole" d="M-4 0V-58H4V0Z" /><path className="mail" d="M16 -76L30 -88L46 -80L30 -66Z" />
          <path className="box" d="M-26 -56V-72A15 15 0 0 1 -11 -87H16A15 15 0 0 1 31 -72V-56Z" /><path className="mouth" d="M1 -56V-72A15 15 0 0 1 31 -72V-56Z" />
          <path className="flag" d="M-15 -72V-104H4V-93H-11V-72Z" />
        </g>
        <g className="near">{near.map((t) => <Tuft key={t.x} t={t} flowers />)}</g>
        <g className="flies">{FLIES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.600" style={{ animationDelay: `${-i * 1.7}s`, animationDuration: `${7 + (i % 3) * 1.6}s` }} />)}</g>
      </svg>
    </>
  );
}
