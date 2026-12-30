import { useImperativeHandle, useLayoutEffect, useRef } from "react";
import { clamp, lerp, smooth, span } from "../paper/math";

// The letter travels through one day. `t` runs from 0 (posted in the morning)
// to 4 (delivered at night), and every colour comes from the portrait on the stamp.
const DAY = [
  // t, top, bottom, disc, how grey the clouds are
  [0.0, "#dfeecd", "#eff5df", "#ffffff", 0],
  [0.9, "#c6e0e6", "#e4efe0", "#fffdf0", 0],
  [1.5, "#9fcbdc", "#d2e7e8", "#fffef5", 0],
  [2.0, "#aed3df", "#dcebe4", "#fffdf0", 0],
  [2.42, "#93a8a8", "#bccac3", "#e6ebe2", 0.3],
  [2.62, "#93a8a8", "#c3cec5", "#e6ebe2", 0.24],
  [3.0, "#ecccb4", "#f7e6d2", "#e07e5c", 0],
  [3.14, "#e9bfa4", "#f5dcc4", "#df7350", 0],
  [3.4, "#8b7f93", "#d99c8c", "#df7350", 0],
  [3.6, "#27455a", "#4c5f78", "#e9f3d9", 0],
  [3.8, "#1b3d4b", "#33596a", "#e9f3d9", 0],
  [4.0, "#143743", "#2b5a62", "#e9f3d9", 0],
].map(([t, ...c]) => [t, ...c.map((v) => (typeof v === "string" ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) : v))]);

const mix = (a, b, k) => a.map((v, i) => Math.round(lerp(v, b[i], k)));
const css = (c) => `rgb(${c.join(" ")})`;
function hour(t) {
  let i = 0;
  while (i < DAY.length - 2 && t > DAY[i + 1][0]) i++;
  const [a, b] = [DAY[i], DAY[i + 1]];
  const k = smooth(span(t, a[0], b[0]));
  return { top: mix(a[1], b[1], k), low: mix(a[2], b[2], k), disc: mix(a[3], b[3], k), dim: lerp(a[4], b[4], k) };
}

/**
 * Clouds are placed by where they are seen: [picture, x, y, distance flown across,
 * distance flown down, nearness, width]. x and y are screen fractions at that moment.
 * They keep to the edges wherever there is something to read.
 */
const CLOUDS = [
  // morning
  [1, 0.03, 0.56, 0, 0, 0.3, 28], [4, 0.88, 0.32, 0, 0, 0.22, 14], [2, 0.99, 0.6, 0, 0, 0.36, 24], [4, 0.02, 0.24, 0, 0, 0.16, 12],
  // the throw
  [3, 0.86, 0.78, 0.7, 0, 0.62, 40], [2, 0.92, 0.24, 1.3, 0, 0.4, 24], [1, 0.8, 0.3, 2.2, 0, 0.7, 36], [4, 0.6, 0.14, 1.8, 0, 0.34, 14],
  [3, 1.02, 0.88, 2.6, 0, 0.5, 34], [2, 0.1, 0.7, 2.9, 0, 0.46, 22],
  // down past the projects
  [1, 0.98, 0.34, 3.3, 0.5, 0.42, 24], [4, 0.03, 0.7, 3.3, 0.9, 0.34, 12], [2, 0.95, 0.8, 3.35, 1.5, 0.5, 22], [3, 0.0, 0.4, 3.35, 2, 0.4, 24],
  [4, 0.93, 0.3, 3.4, 2.5, 0.32, 12], [1, 0.02, 0.85, 3.4, 3.1, 0.46, 24], [2, 0.99, 0.55, 3.45, 3.7, 0.4, 20], [4, 0.05, 0.3, 3.45, 4.2, 0.3, 12],
  [3, 0.96, 0.84, 3.5, 4.7, 0.46, 26],
  // weather: the last number is how far down they start to form; they clear by evening
  [3, 0.46, 0.13, 4.25, 5.4, 0.56, 46, 5.02], [1, 0.16, 0.1, 4.25, 5.4, 0.44, 38, 5.02], [2, 0.8, 0.17, 4.3, 5.4, 0.34, 32, 5.02],
  // evening
  [1, 0.98, 0.7, 5, 5.9, 0.42, 26], [4, 0.02, 0.42, 5, 5.9, 0.3, 13], [2, 0.0, 0.84, 5.3, 6.8, 0.44, 22], [3, 1.0, 0.3, 5.3, 7.4, 0.4, 24],
  [4, 0.03, 0.6, 5.4, 8.2, 0.3, 12], [2, 0.98, 0.8, 5.4, 9, 0.4, 20], [1, 0.1, 0.72, 5.8, 9.8, 0.4, 20],
];
/**
 * The country underneath, in five scenes of three depths. For each: when in the day it
 * comes and goes, which part of the journey it slides past during, how far it is raised (in
 * hundredths of the screen; it sits low where there is something to read), and its ground.
 */
const LAND = [
  ["town", [-1, -0.5, 1.22, 1.4], [0, 1.9], 7, "#a5cc9b"],
  ["sea", [1.36, 1.6, 2.06, 2.24], [2, 5.7], 0, "#6ca8c1"],
  ["hills", [2.14, 2.34, 2.7, 2.88], [5.6, 6.5], 0, "#879d97"],
  ["dusk", [2.78, 2.98, 3.32, 3.48], [6.1, 7.6], -5, "#cb8d73"],
  ["city", [3.42, 3.6, 3.93, 3.985], [7, 9.4], -6, "#17394a"],
];
const DEPTH = [["far", 0.22], ["mid", 0.55], ["near", 1]];
/** These pass between you and the plane, only while it is thrown. */
const NEAR = [[3, 0.3, 1.0, 1.3, 0, 1.6, 74], [1, 0.7, 0.02, 2.2, 0, 2.1, 80]];
const STARS = Array.from({ length: 54 }, (_, i) => {
  const r = (k) => { const s = Math.sin((i + 1) * k) * 43758.5453; return s - Math.floor(s); };
  return [r(12.9898) * 100, r(78.233) * 78, 0.6 + r(39.425) * 1.1];
});

/** Lines of equal pressure, like the ones on a pilot's chart. They close in when the weather does. */
const ISOBARS = [
  "M-60 640C180 560 260 380 470 330S820 420 1010 300 1330 60 1660 40",
  "M-60 760C220 690 330 480 540 440S860 530 1060 410 1380 190 1660 160",
  "M-60 880C260 820 400 590 610 560S900 650 1110 530 1430 330 1660 290",
  "M160 1000C360 930 470 710 680 690S950 780 1160 660 1480 470 1660 430",
];

export default function Sky({ api, still }) {
  const root = useRef(null), disc = useRef(null), stars = useRef(null), rain = useRef(null), near = useRef(null), far = useRef(null), trail = useRef(null), chart = useRef(null), land = useRef(null);

  useImperativeHandle(api, () => {
    let last = "";
    return {
      /** t: time of day. ax, ay: how far the letter has flown across and down, in screens. */
      set(t, ax, ay) {
        const vw = window.innerWidth, vh = window.innerHeight, small = vw < 760 ? 1.7 : 1;
        const key = `${t.toFixed(4)}|${ax.toFixed(4)}|${ay.toFixed(4)}|${vw}|${vh}`;
        if (key === last) return;
        last = key;
        const h = hour(t), html = document.documentElement;
        const top = css(h.top);
        root.current.style.background = `linear-gradient(${top}, ${css(h.low)})`;
        html.style.setProperty("--sky", top);
        const dark = h.top[1] < 104;
        if ((html.dataset.night === "true") !== dark) html.dataset.night = dark;

        // One disc crosses the sky all day: sun until dusk, then moon. Both stay out of the reading column.
        const night = t >= 3.5, low = night && vw < 1180 && vh > vw * 0.9;
        const arc = clamp(t / 3.45);
        const phone = vw < 760 && !night, rise = smooth(span(t, 0.25, 1.1)); // up to the right, away from the words
        const x = phone ? lerp(0.12, 0.83, rise) : night ? (low ? 0.82 : lerp(0.955, 0.8, smooth(span(t, 3.9, 4)))) : lerp(0.08, 0.95, arc);
        const y = phone ? lerp(0.86, Math.max(0.21, 196 / vh), rise) : night ? (low ? Math.max(0.6, 462 / vh) : lerp(0.36, 0.42, smooth(span(t, 3.9, 4)))) : 0.88 - Math.sin(arc * Math.PI) * 0.8;
        disc.current.style.transform = `translate3d(${(x * vw).toFixed(1)}px, ${(y * vh).toFixed(1)}px, 0)`;
        disc.current.style.backgroundColor = css(h.disc);
        disc.current.style.opacity = night ? (vh < 520 ? 0 : low ? smooth(span(t, 3.975, 4)) : smooth(span(t, 3.54, 3.64))) : 1 - smooth(vw < 1180 ? span(t, 2.98, 3.05) : span(t, 3.3, 3.42));
        root.current.dataset.stars = t > 3.7;
        stars.current.style.opacity = smooth(span(t, 3.56, 3.9));

        const wet = smooth(span(t, 2.2, 2.4)) * (1 - smooth(span(t, 2.6, 2.78)));
        rain.current.style.opacity = wet;
        rain.current.style.animationPlayState = wet > 0.01 ? "running" : "paused";
        const storm = smooth(span(t, 2.1, 2.45)) * (1 - smooth(span(t, 2.6, 2.95)));
        chart.current.style.opacity = (0.2 + storm * 0.3) * (1 - 0.7 * smooth(span(t, 3.4, 3.9)));
        chart.current.style.transform = `translate3d(${(-(ax % 1.2) * 0.05 * vw).toFixed(1)}px, ${(-ay * 0.02 * vh).toFixed(1)}px, 0) scale(1.15, ${(1.15 - storm * 0.35).toFixed(3)})`;

        // The land slides by underneath, the near parts faster than the far ones.
        const along = ax + ay * 0.42, wide = Math.max(vw * 1.5, vh * 1.75);
        LAND.forEach(([, [a, b, c, d], [from, to], up], i) => {
          const el = land.current.children[i], o = smooth(span(t, a, b)) * (1 - smooth(span(t, c, d)));
          el.style.visibility = o > 0.004 ? "visible" : "hidden";
          if (o <= 0.004) return;
          el.style.opacity = up < 0 ? o * 0.7 : o; // words pass over these two
          const k = span(along, from, to);
          DEPTH.forEach(([, depth], n) => {
            el.children[n].style.transform = `translate3d(${(-(wide - vw) * (0.5 + (k - 0.5) * depth)).toFixed(1)}px, ${(((1 - o) * (8 + n * 7) - up) * vh * 0.01).toFixed(1)}px, 0)`;
          });
        });

        // Rain clouds go grey. Evening clouds go thin and take the colour of the sky.
        const late = smooth(span(t, 2.75, 3.6));
        const place = (el, list, on) => {
          el.style.visibility = on ? "visible" : "hidden";
          if (!on) return;
          el.style.filter = h.dim > 0.01 ? `brightness(${(1 - h.dim).toFixed(3)})` : "";
          el.style.opacity = 1 - late * 0.84;
          for (let i = 0; i < list.length; i++) {
            const [, cx, cy, atX, atY, d, cw, form] = list[i], n = el.children[i], w = cw * small;
            const left = (cx + (atX - ax) * d) * 100 - w / 2, y = cy + (atY - ay) * d * 1.5 + (small > 1 && cy < 0.3 && atX > 0 ? 0.15 : 0); // below the captions on a phone
            const seen = left < 104 && left + w > -4 && y > -0.4 && y < 1.4;
            if (form) n.style.opacity = smooth(span(ay, form, form + 0.09)) * (1 - smooth(span(ay, 5.42, 5.56)));
            n.style.visibility = seen ? "inherit" : "hidden";
            if (seen) n.style.transform = `translate3d(${((left * vw) / 100).toFixed(1)}px, ${(y * vh).toFixed(1)}px, 0) translateY(-50%)`;
          }
        };
        place(far.current, CLOUDS, true);
        place(near.current, NEAR, t > 1.2 && t < 1.6);
      },
      /** The dotted line behind the plane, in screen pixels. */
      line(points, opacity) {
        const el = trail.current;
        el.style.opacity = opacity;
        if (opacity > 0) el.setAttribute("d", points.length > 1 ? `M${points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}` : "");
      },
    };
  }, []);

  // The morning is already there before the paper is.
  useLayoutEffect(() => { api.current.set(0, 0, 0); }, [api]);
  const seen = (e) => e.currentTarget.classList.add("is-in");

  const cloud = ([n, , , , , , w], i) => (
    <div key={i} className="cloud" style={{ width: `calc(${w}vw * var(--cloud))` }}>
      <img src={`/sky/cloud${n}.webp`} alt="" onLoad={seen} style={{ animationDelay: `${-i * 2.7}s`, animationDuration: `${11 + (i % 5) * 2}s` }} />
    </div>
  );
  return (
    <>
      <div className={`sky ${still ? "is-still" : ""}`} ref={root} aria-hidden="true">
        <i className="grain" />
        <svg className="stars" ref={stars}>{STARS.map(([x, y, r], i) => <circle key={i} cx={`${x}%`} cy={`${y}%`} r={r} />)}</svg>
        <i className="shooting" />
        <svg className="chart" ref={chart} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">{ISOBARS.map((d) => <path key={d} d={d} />)}</svg>
        <i className="disc" ref={disc} />
        <div className="land" ref={land}>
          {LAND.map(([name, , , up, ground]) => <div key={name}>{DEPTH.map(([d]) => <img key={d} src={`/sky/land/${name}-${d}.svg`} alt="" width="2400" height="420" decoding="async" fetchPriority={name === "town" ? "auto" : "low"} onLoad={seen} />)}{up > 0 && <i style={{ height: `calc(${up}vh + 2px)`, background: ground }} />}</div>)}
        </div>
        <div className="clouds" ref={far}>{CLOUDS.map(cloud)}</div>
        <i className="rain" ref={rain} />
        <svg className="trail"><path ref={trail} /></svg>
      </div>
      <div className="clouds is-near" ref={near} aria-hidden="true">{NEAR.map(cloud)}</div>
    </>
  );
}
