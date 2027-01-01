import { useEffect, useRef } from "react";

/**
 * Two arrivals that need more pieces than the page should hold, so they are drawn on a canvas.
 * Both are drawn from the same `--o` as every other arrival (`scene.arrival`, set in arrivals.js), in the picture's own 1890 by 936.
 */
const W = 1890, H = 936;
const clamp = (v) => Math.min(1, Math.max(0, v));
const noise = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const still = () => document.documentElement.dataset.mode === "plain";

/** A canvas that only works while its picture is near the screen. It may reach past the picture; the coordinates stay the picture's. */
function useCanvas(load, draw) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, scene = cv.closest(".scene"), g = cv.getContext("2d");
    let raf = 0, data = null, alive = true, seen = false, blank = true, asked = false, k = 1, ox = 0, oy = 0;
    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(window.devicePixelRatio || 1, 1.5);
      if (!w) return;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); k = (cv.parentElement.clientWidth / W) * d; ox = -cv.offsetLeft * d; oy = -cv.offsetTop * d;
    };
    const frame = (t) => {
      raf = seen ? requestAnimationFrame(frame) : 0;
      if (still() && blank) return;
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (!blank) g.clearRect(0, 0, cv.width, cv.height);
      if (still()) { blank = true; return; }
      g.setTransform(k, 0, 0, k, ox, oy);
      blank = !draw(g, data, scene.arrival ?? { o: 0, x: 0, y: 0 }, t / 1000, scene, oy / k);
    };
    const start = () => { if (seen && data && !raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !asked) { asked = true; load().then((m) => { if (alive) { data = m; start(); } }, () => {}); }
      start();
    }, { rootMargin: "25% 0px" });
    const ro = new ResizeObserver(size);
    io.observe(scene); ro.observe(cv);
    return () => { alive = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [load, draw]);
  return ref;
}

/* DaniTheeGreatt: his pictures are set in stones, so this one is poured. */
const sprite = (w, h, paint) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.translate(w / 2, h / 2); paint(g); return c; };
const loadStones = async () => {
  const { default: { colours, at } } = await import("../data/stones.json");
  const looks = colours.map(([r, gr, b]) => sprite(24, 24, (g) => {
    g.fillStyle = `rgb(${r * 0.5} ${gr * 0.5} ${b * 0.5})`; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill();
    g.fillStyle = `rgb(${r} ${gr} ${b})`; g.beginPath(); g.arc(-0.8, -1.2, 8.4, 0, 7); g.fill();
    g.fillStyle = "rgb(255 255 255 / 0.75)"; g.beginPath(); g.arc(-3, -4, 2.6, 0, 7); g.fill();
  }));
  const star = sprite(64, 64, (g) => {
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, 20); halo.addColorStop(0, "rgb(255 255 255 / 0.9)"); halo.addColorStop(0.3, "rgb(226 232 255 / 0.28)"); halo.addColorStop(1, "transparent");
    g.fillStyle = halo; g.fillRect(-32, -32, 64, 64);
    g.fillStyle = "#fff"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 2 : 30; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
  });
  const stones = [];
  for (let i = 0; i < at.length; i += 3) {
    const n = i / 3, x = at[i], y = at[i + 1];
    // The bottom line fills first, as it would if you poured them.
    stones.push({ x, y, look: looks[at[i + 2]], wait: (1 - y / H) * 0.4 + noise(n, 1) * 0.24, drift: (noise(n, 2) - 0.5) * 210, from: 40 + noise(n, 3) * 260, tilt: noise(n, 4) });
  }
  return { stones, star };
};
function pour(g, { stones, star }, { o, x, y }, t, scene) {
  const o2 = o / 0.86 + 0.07;
  if (o < 0.97) {
    g.globalAlpha = clamp((0.97 - o) * 12);
    for (const s of stones) {
      const p = (o2 - s.wait) / 0.36;
      if (p <= 0) continue;
      if (p >= 1) { g.drawImage(s.look, s.x - 5.4, s.y - 5.4, 10.8, 10.8); continue; }
      // Falls, lands, and gives one small hop.
      const fall = p < 0.72 ? (p / 0.72) ** 2 : 1 - Math.sin(((p - 0.72) / 0.28) * Math.PI) * 0.035;
      g.drawImage(s.look, s.x + s.drift * (1 - Math.min(1, p / 0.72)) - 5.4, -s.from + (s.y + s.from) * fall - 5.4, 10.8, 10.8);
    }
  }
  // They catch the light as the cursor moves. With no cursor, the light goes past by itself.
  const mouse = scene.matches(":hover"), r = mouse ? scene.getBoundingClientRect() : null;
  const lx = mouse ? (((x + 1) / 2) * window.innerWidth - r.left) / r.width * W : ((t * 0.13) % 1) * (W + 900) - 450;
  const ly = mouse ? (((y + 1) / 2) * window.innerHeight - r.top) / r.height * H : H * 0.5;
  const reach = mouse ? 250 : 300, show = clamp((o - 0.62) * 4);
  if (show > 0) for (const s of stones) {
    const dx = s.x - lx + (mouse ? 0 : (s.y - ly) * 0.35);
    if (dx > reach || dx < -reach) continue;
    const near = 1 - Math.hypot(dx, mouse ? s.y - ly : 0) / reach;
    if (near <= 0) continue;
    const lit = clamp((Math.sin(s.tilt * 40 + lx * 0.021 + ly * 0.017 + t * 0.9) - 0.955) * 22) * near;
    if (lit < 0.03) continue;
    const size = 16 + lit * 46;
    g.globalAlpha = show * Math.min(1, lit * 1.8); g.drawImage(star, s.x - size / 2, s.y - size / 2, size, size);
  }
  g.globalAlpha = 1;
  return true;
}
export function Stones() { return <canvas ref={useCanvas(loadStones, pour)} className="stones" aria-hidden="true" />; }

/* Egertton: on his site bats land as the word Obokhian. Here they have already landed, and the lights come on. */
const wing = [[0, -0.16], [0.16, -0.3], [0.42, -0.42], [0.62, -0.36], [1, -0.06], [0.8, -0.06], [0.72, 0.16], [0.56, 0], [0.42, 0.24], [0.28, 0.06], [0.1, 0.3], [0, 0.34]];
const beats = 8;
const loadBats = async () => {
  const { default: at } = await import("../data/perches.json");
  const looks = ["#c3161d", "#8f1016", "#dd2a2c"].map((fill) => Array.from({ length: beats }, (_, n) => sprite(128, 96, (g) => {
    const flap = Math.sin((n / beats) * Math.PI * 2);
    g.scale(60, 60); g.fillStyle = fill; g.beginPath();
    for (const side of [1, -1]) { wing.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](side * x * (1 - Math.abs(flap) * 0.28), y - flap * x * 0.52)); g.closePath(); }
    for (const side of [1, -1]) { g.moveTo(0, -0.16); g.lineTo(side * 0.09, -0.36); g.lineTo(side * 0.13, -0.1); g.closePath(); }
    g.fill();
  })));
  const bats = [];
  for (let i = 0; i < at.length; i += 2) {
    const n = i / 2, x = at[i], y = at[i + 1], a = Math.atan2(y - 420, x - W / 2) + (noise(n, 1) - 0.5) * 1.5;
    bats.push({ x, y, a, look: looks[n % 3], wait: 0.2 + (Math.abs(x - W / 2) / W) * 0.34 + noise(n, 2) * 0.16, far: 900 + noise(n, 3) * 900, curl: (noise(n, 4) - 0.5) * 520, big: 0.9 + noise(n, 5) * 2.6, beat: noise(n, 6) * beats });
  }
  return { bats, looks };
};
function takeOff(g, { bats, looks }, { o }, t, scene, above) {
  const css = getComputedStyle(scene), k = +css.getPropertyValue("--k") || 1, f = +css.getPropertyValue("--f") || 0;
  const left = ((k - 1) * f) / k * W, right = left + W / k, out = 1 / k, up = k > 1 ? 1.5 : 0.72; // on a narrow screen there is more room above than beside
  for (const b of bats) {
    if (b.x < left + 8 || b.x > right - 8) continue;
    const p = clamp((o - b.wait) / 0.46), q = p * p * (3 - p * 2) * 0.35 + p * p * 0.65;
    if (p >= 1) continue;
    const x = b.x + Math.cos(b.a) * b.far * out * q + Math.sin(q * 5) * b.curl * 0.3, y = b.y + Math.sin(b.a) * b.far * up * q - Math.sin(q * Math.PI) * 120 * up;
    // Settled ones only shiver. In the air they row.
    const beat = p > 0 ? t * 17 + b.beat : Math.sin(t * 2.1 + b.beat * 3) > 0.9 ? t * 14 : 1.2;
    const w = 30 * (1 + q * b.big), h = w * 0.75;
    g.globalAlpha = clamp((1 - p) * 4) * clamp((y - h / 2 + above) / 70);
    g.drawImage(b.look[Math.floor(beat) % beats], x - w / 2, y - h / 2, w, h);
  }
  // One stays, as it does on his set, and keeps circling him: in front of the picture, then behind it.
  const here = clamp((o - 0.8) * 6), turn = t * 0.62;
  if (here > 0 && Math.sin(turn) > -0.22) {
    const mid = (left + right) / 2, x = mid + Math.cos(turn) * (W / k) * 0.53, y = H * 0.17 + Math.sin(turn * 2.3) * 70, w = 92 + Math.sin(turn) * 46, tip = Math.sin(turn) * 0.16;
    g.save(); g.globalAlpha = here * clamp((Math.sin(turn) + 0.22) * 7); g.translate(x, y); g.rotate(tip);
    g.drawImage(looks[0][Math.floor(t * 13) % beats], -w / 2, -w * 0.375, w, w * 0.75); g.restore();
  }
  g.globalAlpha = 1;
  return true;
}
export function Bats() { return <canvas ref={useCanvas(loadBats, takeOff)} className="bats" aria-hidden="true" />; }
