import { axis, clamp, curve, inCubic, lerp, look, mix3, outCubic, qmul, slerp, smooth, smoother, span } from "./math";
import { createRenderer } from "./gl";
import { photograph } from "./photo";
import { address, reply } from "./letters";
import { guest } from "../guest";
import { sound } from "../sound";
import { post } from "../post";
import { crumple, finish, foldLetter, foldPlane, loadCrumple, loadSheet } from "./sheet";

const ID = [0, 0, 0, 1];
const PAPER = [0xf8 / 255, 0xf8 / 255, 0xee / 255]; // --paper in base.css

/**
 * The first flight, in units of [half width, half height, height].
 * Away over the reader's shoulder, one loop, then in close and home.
 */
const ROUTE = [
  [0, 0, 0], [0.26, 0.26, -0.12], [0.74, 0.44, -0.6], [0.72, 0.8, -1.2], [0.3, 0.74, -1.35],
  [-0.2, 0.3, -1.1], [-0.6, 0.12, -0.85], [-0.8, 0.5, -0.8], [-0.54, 0.84, -0.8], [-0.3, 0.46, -0.65],
  [-0.12, -0.16, -0.2], [0.24, -0.4, 0.2], [0.26, -0.06, 0.14], [0, 0, 0],
];
/** The approach at the end: one more climb over the dusk, then down. The ends are filled in live. */
const HOME = [[0.5, 0.3, -0.5], [0.2, 0.8, -1.2], [-0.34, 0.62, -0.95]];
const AROUND = [[-0.3, 0.42, -0.5], [0.1, 0.86, -0.9], [1.9, 0.8, -0.7]];
/** A lap from where the plane is parked, kept to the side without words. */
const LAP = [[0.62, 0.2, 0], [0.7, 0.72, -0.35], [0.36, 0.9, -0.5], [0.1, 0.48, -0.3]];
const AWAY = [[0.6, 0.16, 0], [0.66, 0.7, -0.35], [0.32, 0.84, -0.55], [0.12, 0.42, -0.45], [0.46, 0.24, -0.6], [1.8, 1.3, -2.3]];

/** Sounds that belong to a moment: [how far through that part, what is heard]. */
const CUES = {
  0: [[0.13, "open"], [0.3, "open"], [0.43, "slide"], [0.71, "open"], [0.79, "open"]],
  1: [[0.19, "crease"], [0.31, "crease"], [0.42, "crease"], [0.51, "crease"], [0.6, "throw"]],
  1.5: [[0.25, "open"], [0.45, "open"], [0.65, "open"]],
  2: [[0.2, "scrunch"], [0.34, "scrunch"], [0.7, "open"], [0.8, "scrunch"]],
  3: [[0.25, "crease"], [0.45, "crease"], [0.62, "crease"], [0.77, "crease"], [0.9, "throw"]],
};

/**
 * Scroll position in, picture out. Nothing here remembers what happened before,
 * so scrolling backwards, stopping halfway or jumping to a chapter always
 * lands on the same frame.
 */
export class Stage {
  constructor({ canvas, base, sheets, captions = [], hero, rest, sky, onLand, onReady }) {
    Object.assign(this, { canvas, base, sheets, captions, hero, rest, sky, onLand });
    this.s = window.scrollY;
    this.born = performance.now();
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.airs = [...document.querySelectorAll("[data-air]")];
    this.tucks = [...document.querySelectorAll("[data-tuck]")];
    this.legs = [...document.querySelectorAll("[data-leg]")];
    this.cinema = document.querySelector("[data-cinema]");
    this.screen = this.cinema?.querySelector("[data-screen]");
    this.parked = { hover: 0, trip: null, gone: false };
    this.landed = undefined;
    this.frame = this.frame.bind(this);
    this.wake = this.wake.bind(this);
    this.start(onReady);
  }

  async start(onReady) {
    try {
      this.sheet = await loadSheet(this.base);
      this.gl = await createRenderer(this.canvas, this.base, PAPER);
    } catch (error) {
      console.warn("Paper animation unavailable, showing the plain letter.", error);
      post.leave(false);
      onReady(false);
      return;
    }
    // Without this the envelope arrives unaddressed, which is no reason to keep anyone waiting.
    await address(this.base, guest).then(this.gl.address, (e) => console.warn("Could not address the envelope", e));
    if (this.dead) return;
    const fresh = window.scrollY < 40;
    if (fresh) await post.finish();
    if (this.dead) return;
    this.posted = fresh && post.showing; // the same envelope is already lying there, so it doesn't drop in
    this.born = performance.now();
    this.sync();
    onReady(true);
    post.leave(this.posted);
    this.gl.rest().then(this.wake, (e) => console.warn("Some paper textures are missing", e));
    loadCrumple(this.sheet, this.base).then(this.wake, (e) => console.warn("Crumple data missing", e));

    const on = (t, e, f) => {
      t.addEventListener(e, f, { passive: true });
      this.off.push(() => t.removeEventListener(e, f));
    };
    this.off = [];
    on(window, "scroll", this.wake);
    on(window, "resize", this.wake);
    on(window, "pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
      if (this.live) this.wake();
    });
    this.ro = new ResizeObserver(() => { this.wake(); this.reprint(); });
    this.ro.observe(document.body);
    this.wake();
    await document.fonts.ready;
    for (const i of [0, 1, 2]) await this.print(i);
  }

  /** Prints the words of one page onto the paper that folds. */
  async print(i) {
    if (this.dead || this.unprintable) return;
    const el = this.sheets[i], ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    try {
      const [top, bottom] = await photograph(el, Math.round(Math.min(1456, el.offsetWidth * ratio)));
      if (this.dead) return;
      this.gl.write(i * 2, top);
      this.gl.write(i * 2 + 1, bottom);
      document.documentElement.dataset.ink = "printed";
      this.wake();
    } catch (error) {
      // The words then fade in once the page lies flat, as they would without this.
      this.unprintable = true;
      delete document.documentElement.dataset.ink;
      console.warn("Could not print the page onto the paper.", error);
    }
  }

  /** Once things have settled: after a resize, or when something on a page has changed. */
  reprint(only) {
    this.stale = new Set([...(this.stale ?? []), ...(only === undefined ? [0, 1, 2] : [only])]);
    clearTimeout(this.printing);
    this.printing = setTimeout(async () => {
      if (window.scrollY !== this.s) return this.reprint(only ?? [...this.stale][0]);
      const list = [...this.stale];
      this.stale.clear();
      for (const i of list) await this.print(i);
    }, 700);
  }

  /** Draws this scroll position now, with nothing trailing behind. */
  sync() {
    if (!this.gl) return;
    cancelAnimationFrame(this.raf);
    this.s = window.scrollY;
    this.last = performance.now();
    this.frame(this.last);
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.printing);
    delete document.documentElement.dataset.ink;
    this.off?.forEach((f) => f());
    this.ro?.disconnect();
  }

  wake() {
    if (!this.raf && !this.dead && this.gl) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  /** The parked plane takes off: "lap" comes back round, "away" carries the reply. */
  launch(kind) {
    if (this.parked.trip || this.parked.gone) return;
    this.parked.trip = { kind, at: performance.now(), ms: kind === "away" ? 3400 : 3800 };
    this.wake();
  }
  /** The parked plane opens up, takes the visitor's words, folds again and flies them home. */
  async deliver(words, mailbox, done) {
    if (!this.gl || this.parked.trip || this.parked.gone) return done();
    try { this.gl.write(6, await reply(words)); } catch (e) { console.warn("Could not write the reply out", e); }
    this.parked.trip = { kind: "reply", at: performance.now(), ms: 7200, mailbox, done };
    this.wake();
  }
  hover(on) {
    this.parked.to = on ? 1 : 0;
    this.wake();
  }

  frame(now) {
    this.raf = 0;
    const dt = Math.min(0.12, (now - this.last) / 1000);
    this.last = now;
    const y = window.scrollY;
    const vh = this.canvas.clientHeight;
    const gap = y - this.s;
    // The paper has weight: it trails the scroll a little. Jumps are taken at once.
    if (Math.abs(gap) > vh * 2.4) this.s = y;
    else this.s += gap * (1 - Math.exp(-dt * 12));
    if (Math.abs(y - this.s) < 0.4) this.s = y;

    const pt = this.pointer;
    pt.x += (pt.tx - pt.x) * (1 - Math.exp(-dt * 5));
    pt.y += (pt.ty - pt.y) * (1 - Math.exp(-dt * 5));
    const b = this.parked;
    b.hover += ((b.to ?? 0) - b.hover) * (1 - Math.exp(-dt * 7));
    if (b.trip && now - b.trip.at > b.trip.ms) {
      const { kind, done } = b.trip;
      b.gone = kind !== "lap";
      b.trip = null;
      done?.();
    }

    const from = this.heard ?? this.s;
    const scene = this.compose(now);
    this.heard = this.s;
    const speed = Math.abs(this.s - from) / vh / Math.max(dt, 0.008); // screens a second
    const { rub = 0, air = 0, late = 0 } = scene.sound ?? {};
    const trip = b.trip ? 1 : Math.min(1, speed * 1.1);
    const t = this.hour ?? 0, quiet = this.landed >= 0 ? 0.45 : 1;
    sound.hear({
      paper: rub * trip, air: air * (0.12 + 0.88 * trip), late,
      pan: scene.paper ? scene.paper.p[0] / (this.canvas.clientWidth / 2) : 0,
      sea: smooth(span(t, 1.35, 1.7)) * (1 - smooth(span(t, 2.02, 2.25))) * quiet + 0.4 * smooth(span(t, 2.95, 3.1)) * (1 - smooth(span(t, 3.4, 3.6))) * quiet,
      wet: smooth(span(t, 2.2, 2.4)) * (1 - smooth(span(t, 2.6, 2.78))),
    });
    this.gl.resize(this.canvas.clientWidth, vh, Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 2 : 1.75));
    if (scene.paper) finish(this.sheet);
    this.gl.draw(scene, this.sheet);

    const busy =
      this.s !== y || now - this.born < 2200 || b.trip ||
      Math.abs((b.to ?? 0) - b.hover) > 0.004 ||
      (this.live && Math.abs(pt.tx - pt.x) + Math.abs(pt.ty - pt.y) > 0.004);
    if (busy) this.raf = requestAnimationFrame(this.frame);
  }

  land(i) {
    if (i === this.landed) return;
    this.landed = i;
    // The page takes over from the drawing in the same frame, so nothing blinks.
    if (i >= 0) sound.land();
    this.sheets.forEach((el, k) => el.classList.toggle("is-landed", k === i));
    this.onLand(i);
  }

  /** Where everything is, in scroll positions. Read fresh each frame, so layout can change freely. */
  measure() {
    const vw = this.canvas.clientWidth, vh = this.canvas.clientHeight, sy = window.scrollY;
    const box = (el) => el.getBoundingClientRect();
    const rects = this.sheets.map(box);
    const W = rects[0].width, page = W * Math.SQRT2;
    const topY = Math.max(vh * 0.09, vh - page * 0.97);
    const lowY = Math.min(vh * 0.93, page * 0.97);
    const land = rects.map((r) => r.top + sy - topY);
    const lift = rects.map((r, i) => Math.max(land[i] + 1, r.bottom + sy - lowY));
    const restBox = box(this.rest);
    // Landed by the time the last section fills the screen, wherever the hill puts the landing place.
    const closing = box(this.rest.parentElement).top, hill = restBox.top + restBox.height / 2;
    const end = (vw < 760 ? Math.max(closing, hill - vh * 0.84) : Math.min(hill - vh * 0.5, closing)) + sy;

    // The two stretches of open air, and the gaps in them that belong to the plane.
    const part = (n) => {
      const els = this.airs.filter((e) => e.dataset.air === n);
      const first = box(els[0]), last = box(els[els.length - 1]);
      const from = first.top + sy - vh * 0.72, to = last.bottom + sy - vh * (n === "1" ? 0.42 : 0.12);
      const inside = (r) => r.top >= first.top - 1 && r.bottom <= last.bottom + 1;
      const legs = this.legs.map(box).filter(inside).map((r) => r.top + sy + r.height / 2 - vh / 2);
      // At the cinema it holds still in the middle for as long as the screen is stuck there.
      const film = n === "3" && this.cinema ? box(this.cinema) : null;
      const show = film ? [film.top + sy, film.bottom + sy - vh] : null;
      if (show) legs.push(...show);
      legs.sort((a, b) => a - b);
      const tucks = this.tucks.map((e) => ({ el: e, r: box(e) })).filter(({ r }) => inside(r));
      // Keys are [scroll, x, y, depth], in half screens. In each gap the plane is in the middle and close.
      // Everywhere else it rides behind a picture, moving with it, or waits off to the side.
      const small = vw < 760, away = 1.1 + (Math.min(vw * 0.6, vh * 0.5) * 1.2) / (vw / 2);
      const pts = [[from, 0, 0, 0]];
      const add = (at, x, y, z) => { if (at > pts[pts.length - 1][0] + vh * 0.05) pts.push([at, x, y, z]); };
      // Beside the first heading, where there is room for it.
      const head = box(els[0].querySelector(".air-head"));
      add(head.top + sy + head.height / 2 - vh / 2, small ? 0.4 : 0.52, small ? -0.5 : 0.12, -0.45);
      const stops = [...legs, to];
      stops.forEach((gap, i) => {
        const before = i ? stops[i - 1] : from;
        if (show && gap === show[0]) { add(gap - vh * 0.5, 0.5, 0.42, -0.5); return add(gap, 0, 0.06, 0); }
        if (show && gap === show[1]) return add(gap, 0, 0.06, 0);
        const t = tucks.find(({ r }) => { const c = r.top + sy + r.height / 2 - vh / 2; return c > before && c < gap; });
        if (t) {
          const c = t.r.top + sy + t.r.height / 2 - vh / 2;
          const x = (t.r.left + t.r.width / 2 - vw / 2) / (vw / 2) * 1.9; // further away, so further out
          const ride = Math.min(vh * 0.4, (c - before) * 0.5);
          add(c - ride, x, (-2 * ride / vh) * 1.9, -2);
          if (t.el.dataset.tuck === "side") {
            add(c + vh * 0.12, x, 0.4, -2);
            add(c + vh * 0.34, away, 0.35, -0.6);
            add(gap - vh * 0.5, away, 0.3, -0.4); // and it stays there while there is something to read
          } else add(c + Math.min(ride, (gap - c) * 0.5), x, (2 * ride / vh) * 1.9, -2);
        } else {
          add(before + vh * 0.5, away, 0.2, -0.4);
          add(gap - vh * (gap === to ? 0.36 : 0.52), away, 0.3, -0.4);
        }
        if (gap !== to) add(gap, i % 2 ? 0.12 : -0.12, 0.02, 0.02);
      });
      add(to, 0, 0, 0);
      if (pts[pts.length - 1][0] < to) { pts[pts.length - 1] = [to, 0, 0, 0]; }
      return { from, to, pts, els, show };
    };
    const air1 = part("1"), air3 = part("3");

    // Keyframes for the sky: scroll, hour of the day, distance across, distance down.
    const k = [[0, 0, 0, 0], [land[0], 1, 0.35, 0], [lift[0], 1.02, 0.5, 0.1]];
    const add = (at, t, x, y) => { const l = k[k.length - 1]; k.push([Math.max(at, l[0] + 1), t, l[2] + x, l[3] + y]); };
    add(lerp(lift[0], air1.from, 0.5), 1.2, 0.15, 0);
    add(air1.from, 1.6, 2.7, 0);
    add(air1.to, 1.92, 0.2, 5);
    add(land[1], 2, 0.2, 0.1);
    add(lift[1], 2.02, 0.12, 0.1);
    add(land[2], 3, 0.6, 0);
    add(lift[2], 3.02, 0.12, 0.1);
    add(air3.from, 3.1, 0.3, 0);
    // In the evening each section keeps its own hour, and the light changes in the gaps.
    const down = (at) => 4 * span(at, air3.from, end) + 5.5;
    for (const el of air3.els) {
      const r = box(el), t = +el.dataset.time;
      for (const [at, hour] of [[r.top + sy - vh * 0.5, t], [r.bottom + sy - vh * 0.55, t + 0.02]]) {
        const l = k[k.length - 1];
        if (at > l[0]) k.push([at, hour, l[2] + 0.05, down(at)]);
      }
    }
    k.push([Math.max(end, k[k.length - 1][0] + 1), 4, k[k.length - 1][2] + 0.5, down(end)]);
    return { vw, vh, sy, rects, W, page, land, lift, restBox, end, air1, air3, keys: k };
  }

  compose(now) {
    const m = this.measure(), { vw, vh, rects, W, page, land, lift, end, air1, air3 } = m;
    const { s } = this;
    this.setSky(m);
    const arrive = (i) => ({ p: [rects[i].left + W / 2 - vw / 2, vh / 2 - (rects[i].top + page / 2), 0], w: W });
    const leave = (i) => ({ p: [rects[i].left + W / 2 - vw / 2, vh / 2 - (rects[i].bottom - page / 2), 0], w: W });

    for (let i = 0; i < 3; i++) {
      if (s >= land[i] - 0.5 && s <= lift[i] + 0.5) {
        this.land(i);
        this.live = false;
        this.speak(-1, 0);
        this.sky.line([], 0);
        return { shadow: 0, lift: 0, sound: { late: i === 2 ? 0.1 : 0 } };
      }
    }
    this.land(-1);
    this.live = true;

    // Working size of the sheet while it is in the air.
    const S = Math.min(vw * 0.6, vh * 0.5);
    this.speak(0, clamp(s / land[0]));
    const scene = this.act(s, m, S, arrive, leave, now);
    // What each part of the journey sounds like.
    const fold = span(s, lift[0], air1.from) * 0.81;
    scene.sound =
      s < land[0] ? { rub: s > land[0] * 0.05 ? 0.9 : 0 } :
      s < air1.from ? { rub: fold < 0.45 ? 1 : 0, air: smooth(span(fold, 0.48, 0.55)) } :
      s < air1.to ? { air: 0.8 } :
      s < land[1] ? { rub: 0.9 } :
      s < land[2] ? { rub: 1.3 } :
      s < air3.from ? { rub: 0.9 } :
      { air: scene.air ?? 0.6, rub: scene.rub ?? 0, late: smooth(span(s, air3.from, end)) };
    return scene;
  }

  act(s, m, S, arrive, leave, now) {
    const { vw, vh, land, lift, restBox, end, air1, air3 } = m;
    if (s < land[0]) return this.envelope(clamp(s / land[0]), now, vw, vh, arrive(0));
    if (s < air1.from) return this.flight(this.speak(1, span(s, lift[0], air1.from)) * 0.81, m, S, leave(0), arrive(1));
    if (s < air1.to) return this.cruise(s, m, air1, S, 1);
    if (s < land[1]) return this.flight(0.81 + 0.19 * this.speak(1.5, span(s, air1.to, land[1])), m, S, leave(0), arrive(1));
    if (s < land[2]) return this.tumble(this.speak(2, span(s, lift[1], land[2])), vw, vh, S, leave(1), arrive(2));
    if (s < air3.from) return this.refold(this.speak(3, span(s, lift[2], air3.from)), m, S, leave(2));
    if (s < air3.to) return this.cruise(s, m, air3, S, 3);
    const size = Math.min(restBox.width, restBox.height) * 0.78;
    const spot = [restBox.left + restBox.width / 2 - vw / 2, vh / 2 - (restBox.top + restBox.height / 2), 0];
    return this.finale(this.speak(4, span(s, air3.to, end)), m, S, { p: spot, w: size });
  }

  /** Reads the sky's keyframes at this scroll position. */
  setSky({ keys, vh }) {
    const { s } = this;
    let i = 0;
    while (i < keys.length - 2 && s > keys[i + 1][0]) i++;
    const [a, b] = [keys[i], keys[i + 1]], k = span(s, a[0], b[0]);
    this.hour = lerp(a[1], b[1], k);
    this.sky.set(this.hour, lerp(a[2], b[2], i === 3 ? smooth(k) : k), lerp(a[3], b[3], k), vh);
  }

  /** Position on a cruise at scroll position q. The path is fixed to the page, so it scrolls with it. */
  along(q, pts, vw, vh) {
    let i = 0;
    while (i < pts.length - 2 && q > pts[i + 1][0]) i++;
    // Cubic Hermite with unequal steps and limited slopes, so it never overshoots a key.
    const [a, b] = [pts[i], pts[i + 1]], h = b[0] - a[0], t = span(q, a[0], b[0]);
    const slope = (j, c) => {
      if (j <= 0 || j >= pts.length - 1) return 0;
      const l = (pts[j][c] - pts[j - 1][c]) / (pts[j][0] - pts[j - 1][0]), r = (pts[j + 1][c] - pts[j][c]) / (pts[j + 1][0] - pts[j][0]);
      return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
    };
    const at = (c) => {
      const t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * slope(i, c) + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * h * slope(i + 1, c);
    };
    return [(at(1) * vw) / 2, (at(2) * vh) / 2, at(3) * vh];
  }
  bearing(q, { from, to, pts }, vw, vh) {
    const at = (u) => {
      const y = from + u * (to - from), p = this.along(y, pts, vw, vh);
      return [p[0], p[1] - (y - from) * 0.75, p[2]];
    };
    return this.steer(at, clamp((q - from) / (to - from), 0.004, 0.996), vh, (vh * 0.07) / (to - from), 0.4);
  }

  /** In the open air: big and close in the gaps, small and out of sight behind each picture. */
  cruise(s, m, part, S, act) {
    const { vw, vh } = m;
    this.speak(-1, 0);
    foldPlane(this.sheet, 1, 1, 1, 1);
    const p = this.along(s, part.pts, vw, vh);
    const q = this.bearing(s, part, vw, vh);
    const begin = span(s, part.from, part.from + vh * 0.35);
    const q0 = act === 1 ? this.steer((k) => this.route(k, m), 0.992, vh) : this.held(1);
    const d = Math.max(vh, 700) * 1.9, dots = [];
    for (let y = Math.max(part.from, s - vh * 1.15); y < s - vh * 0.16; y += vh * 0.02) {
      const a = this.along(y, part.pts, vw, vh), f = d / (d - a[2]);
      dots.push([vw / 2 + a[0] * f, vh / 2 - a[1] * f - (s - y)]);
    }
    this.sky.line(dots, dots.length > 1 ? (vw < 760 ? 0.45 : 0.85) * smooth(span(s, part.from + vh * 0.2, part.from + vh * 0.5)) : 0);
    if (part.show) {
      const seen = this.project(s, part.show, p, q, S, m);
      if (seen) return seen;
    }
    return {
      paper: { p, q: slerp(q0, q, smooth(begin)), w: S, from: act, to: 2, mix: 1, grain: m.W, ink: act === 1 ? [2, 2, 0] : [5, 5, 0] },
      lift: 110, shadow: 0.3 * clamp(1 + p[2] / (vh * 1.9)), cast: 1,
    };
  }

  /** At the cinema: the plane undoes itself in the air and hangs there as the screen. Afterwards it folds up again. */
  project(s, [from, to], p, q, S, m) {
    const k = span(s, from, to);
    const lit = smooth(span(k, 0.3, 0.37)) * (1 - smooth(span(k, 0.8, 0.85)));
    if (this.lit !== lit) {
      this.lit = lit;
      this.cinema.style.setProperty("--lit", lit.toFixed(3));
      this.cinema.classList.toggle("is-lit", lit > 0.5);
      if (lit < 0.05) this.cinema.dispatchEvent(new Event("dark"));
    }
    if (k <= 0 || k >= 1) return null;
    const undo = span(k, 0.03, 0.29), redo = span(k, 0.86, 0.985);
    const f = (a, b, c, d) => 1 - smoother(span(undo, a, b)) * (1 - smoother(span(redo, c, d)));
    foldPlane(this.sheet, f(0.6, 1, 0, 0.35), f(0.38, 0.85, 0.22, 0.55), f(0.18, 0.62, 0.48, 0.8), f(0, 0.4, 0.72, 1));
    const flat = smoother(span(k, 0.04, 0.28)) * (1 - smoother(span(k, 0.86, 0.97)));
    const r = this.screen.getBoundingClientRect(); // the paper hangs on its side, exactly where the film will be
    const spot = [r.left + r.width / 2 - m.vw / 2, m.vh / 2 - (r.top + r.height / 2), 0];
    this.sky.line([], 0);
    return {
      paper: {
        p: mix3(p, spot, flat), q: slerp(q, axis(0, 0, 1, Math.PI / 2), flat), w: lerp(S, r.width / Math.SQRT2, flat),
        from: 3, to: 2, mix: 1, grain: m.W, ink: [5, 7, smooth(span(flat, 0.05, 0.6))],
      },
      lift: lerp(110, 40, flat), shadow: 0.3, cast: 1, rub: (undo > 0 && undo < 1) || (redo > 0 && redo < 1) ? 1 : 0, air: 0.4 * (1 - flat),
    };
  }

  /** How the finished plane is held in the hand, just before a throw. */
  held(tilt) {
    return qmul(axis(0, 0, 1, -0.32 * tilt), axis(1, 0, 0, -0.72 * tilt));
  }
  route(k, { vw, vh }) {
    const unit = [vw / 2, vh / 2, vh];
    return curve(ROUTE, k).p.map((v, i) => v * unit[i]);
  }

  /** Draws the dotted line along the path already flown. */
  trace(at, from, to, opacity) {
    if (opacity < 0.01 || to <= from) return this.sky.line([], 0);
    const vw = this.canvas.clientWidth, vh = this.canvas.clientHeight, d = Math.max(vh, 700) * 1.9;
    const pts = [];
    const n = Math.ceil((to - from) * 110) + 1;
    for (let i = 0; i <= n; i++) {
      const [x, y, z] = at(from + ((to - from) * i) / n), k = d / (d - z);
      pts.push([vw / 2 + x * k, vh / 2 - y * k]);
    }
    this.sky.line(pts, opacity);
  }

  /** Which way a plane on this path faces: nose along the path, wings leaning into the turn. */
  steer(at, t, vh, e = 0.012, lean = 1) {
    const a = at(Math.max(0, t - e)), b = at(t), c = at(Math.min(1, t + e));
    const dir = [0, 1, 2].map((i) => c[i] - a[i]);
    const l = Math.hypot(...dir) || 1;
    const pull = [0, 1, 2].map((i) => (c[i] - 2 * b[i] + a[i]) / ((l * l) / vh));
    const g = Math.min(1, 0.9 / (Math.hypot(...pull) || 1));
    const up = [pull[0] * g * 1.25 * lean, pull[1] * g * 1.25 * lean + 0.42, pull[2] * g * lean + 0.85];
    return look(dir, up);
  }

  /** Fades the short lines written on the desk while the paper is busy. */
  speak(act, p) {
    const was = this.cued;
    this.cued = { act, p };
    if (was?.act === act && Math.abs(p - was.p) < 0.25) for (const [at, name] of CUES[act] ?? []) if (was.p < at !== p < at) sound.cue(name);
    if (this.hero) {
      const o = act === 0 ? 1 - smooth(span(p, 0.015, 0.11)) : 0;
      this.hero.style.opacity = o;
      this.hero.style.visibility = o < 0.02 ? "hidden" : ""; // its link must not be reachable once gone
    }
    for (const el of this.captions) {
      const { act: a, from, to } = el.dataset;
      const o = +a === act ? smooth(span(p, +from, +from + 0.035)) * (1 - smooth(span(p, +to - 0.035, +to))) : 0;
      el.style.opacity = o;
      el.style.transform = `translateY(${((1 - smooth(span(p, +from, +from + 0.06))) * 26 - smooth(span(p, +to - 0.05, +to)) * 20).toFixed(1)}px)`;
    }
    if (act === 0 || act === 2) this.sky.line([], 0);
    return p;
  }

  /** Chapter 0: the envelope turns over, opens, and gives up the letter. */
  envelope(p, now, vw, vh, page) {
    const pt = this.pointer;
    const E = Math.min(vw * (vw < 700 ? 0.92 : 0.82), vh * 0.86, Math.max(700, vh * 0.62), Math.max(220, (vh - 215) * 1.3));
    const born = clamp((now - this.born) / 1500);
    const drop = this.posted ? 0 : 1 - outCubic(born);
    const settle = this.posted ? 0 : Math.sin(born * Math.PI * 1.6) * (1 - born) * 0.05;
    // The postmark comes down on it, and it gives a little.
    const thump = this.posted ? Math.sin(clamp(born * 3.4) * Math.PI) : 0;

    const turn = smoother(span(p, 0.05, 0.25));
    const open = smoother(span(p, 0.25, 0.39));
    const out = smooth(span(p, 0.37, 0.57));
    const fall = inCubic(span(p, 0.54, 0.74));
    const top = 1 - smoother(span(p, 0.62, 0.8));
    const bottom = 1 - smoother(span(p, 0.7, 0.88));
    const grow = smoother(span(p, 0.64, 1));

    const still = (1 - turn) * 1 + 0.35 * turn;
    const q0 = qmul(
      axis(1, 0, 0, pt.y * 0.09 * still + 0.05 * (1 - turn)),
      qmul(axis(0, 1, 0, Math.PI * (1 + turn) + pt.x * 0.13 * still), axis(0, 0, 1, (0.035 + drop * 0.22 + settle) * (1 - turn * 1.6))),
    );
    const base = [0, vh * (0.015 + drop * 0.62) - E * 0.13 * open, Math.sin(turn * Math.PI) * E * 0.25];
    const env = {
      p: [base[0], base[1] - fall * (vh * 1.15), base[2] - fall * 60],
      q: qmul(axis(1, 0, 0, -0.35 * fall), q0),
      w: E * (1 - thump * 0.022),
      flap: open * Math.PI * 1.012,
    };

    const { sheet } = this;
    foldLetter(sheet, top, bottom);
    // The folded letter rides inside the envelope, then rises along its plane.
    const w0 = E * 0.93;
    const h3 = (w0 * Math.SQRT2) / 3;
    const inside = [base[0], base[1] - E * 0.25 + h3 / 2 + E * 0.012 + out * h3 * 1.08, base[2] + E * 0.003];
    const hold = [0, lerp(inside[1], vh * 0.02, grow), E * 0.006 * (1 - grow)];
    const paper = {
      p: mix3(hold, page.p, grow),
      q: slerp(q0, ID, smooth(span(p, 0.5, 0.66))),
      w: lerp(w0, page.w, grow),
      from: 1, to: 1, mix: 1, grain: page.w, ink: [0, 0, 0],
    };
    // Once the flip is done the envelope faces away from its address side.
    if (p < 0.24) paper.hidden = true;
    const inAir = Math.sin(turn * Math.PI) * 60 + drop * 120;
    return {
      env: fall < 1 ? env : null,
      paper: paper.hidden ? null : paper,
      lift: lerp(26 + inAir, 10, grow) + 26 * Math.sin(grow * Math.PI),
      shadow: 0.34 * (this.posted ? 1 : born),
      cast: 1 - smooth(span(grow, 0.6, 0.98)),
    };
  }

  /**
   * Folded into a dart and thrown (0 to 0.81), then, once the projects are behind
   * it, caught and unfolded (0.81 to 1). The cruise happens in between.
   */
  flight(p, m, S, a, b) {
    const { vw, vh } = m;
    const up = smoother(span(p, 0, 0.13));
    const down = smoother(span(p, 0.9, 1));
    const undo = span(p, 0.83, 0.955);
    const f = (x, y, u, v) => smoother(span(p, x, y)) * (1 - smoother(span(undo, u, v)));
    foldPlane(this.sheet, f(0.09, 0.2, 0.55, 1), f(0.19, 0.3, 0.35, 0.85), f(0.29, 0.38, 0.12, 0.6), f(0.37, 0.44, 0, 0.4));

    const t = span(p, 0.485, 0.81);
    const at = (k) => this.route(k, m);
    const eased = t * t * 0.35 + t * 0.65; // gathers speed off the hand
    const pos = at(eased);
    const held = this.held(smooth(span(p, 0.1, 0.42)) * (1 - smooth(span(undo, 0.2, 0.95))));
    let q;
    if (p < 0.81) {
      q = slerp(held, this.steer(at, clamp(eased, 0.004, 0.992), vh), smooth(span(t, 0, 0.1)));
      this.trace(at, 0.02, eased - 0.03, smooth(span(t, 0.04, 0.16)) * (1 - smooth(span(t, 0.9, 1))) * 0.95);
    } else {
      q = slerp(this.bearing(m.air1.to, m.air1, vw, vh), held, smooth(span(p, 0.81, 0.86)));
      this.sky.line([], 0);
    }
    // A small draw back before the throw.
    const pull = Math.sin(clamp(span(p, 0.445, 0.5)) * Math.PI) * S * 0.09;
    // On wide screens the folding happens to the right of the words.
    const aside = vw > 1000 ? vw * 0.075 * (1 - smooth(span(t, 0, 0.5))) : 0;
    const centre = [pos[0] - pull * 0.35 + aside, pos[1] - pull, pos[2]];

    let place = mix3(a.p, centre, up);
    place = mix3(place, b.p, down);
    const far = clamp(1 + pos[2] / (vh * 0.9));
    const air = up * (1 - down);
    const flying = smooth(span(t, 0, 0.1)) * (1 - smooth(span(p, 0.81, 0.88)));
    return {
      paper: {
        p: place,
        q: slerp(q, ID, Math.max(1 - up, down)),
        w: lerp(lerp(a.w, S, up), b.w, down),
        from: 1, to: 2, mix: smooth(span(p, 0.1, 0.4)), grain: lerp(a.w, b.w, down),
        // The words change while the page is folded and in the air.
        ink: [1, 2, smooth(span(p, 0.55, 0.7))],
      },
      lift: 10 + air * (34 + 66 * flying),
      shadow: lerp(0.3, 0.34 * far, air),
      cast: air,
    };
  }

  /** The same page, folded once more in the late light, and let go. */
  refold(p, m, S, a) {
    const { vw } = m;
    const up = smoother(span(p, 0, 0.22));
    const f = (x, y) => smoother(span(p, x, y));
    foldPlane(this.sheet, f(0.14, 0.36), f(0.34, 0.54), f(0.52, 0.7), f(0.68, 0.84));
    const aside = vw > 1000 ? vw * 0.075 * (1 - smooth(span(p, 0.84, 1))) : 0;
    this.sky.line([], 0);
    return {
      paper: {
        p: mix3(a.p, [aside, 0, 0], up), q: slerp(ID, this.held(smooth(span(p, 0.15, 0.8))), up),
        w: lerp(a.w, S, up), from: 3, to: 2, mix: smooth(span(p, 0.15, 0.7)), grain: a.w, ink: [5, 5, 0],
      },
      lift: 10 + up * 34, shadow: lerp(0.3, 0.34, up), cast: up,
    };
  }

  /** Between 2 and 3: a draft that didn't work, and the second look at it. */
  tumble(p, vw, vh, S, a, b) {
    const up = smoother(span(p, 0, 0.16));
    const down = smoother(span(p, 0.86, 1));
    const squeeze = smooth(span(p, 0.08, 0.43));
    const relax = smooth(span(p, 0.63, 0.92));
    const k = squeeze * (1 - relax);
    crumple(this.sheet, k);

    // Tossed aside, rolls to a stop, gets picked up again.
    const roll = outCubic(span(p, 0.4, 0.58));
    const back = smoother(span(p, 0.6, 0.8));
    const hop = Math.sin(span(p, 0.39, 0.5) * Math.PI) * 0.16 + Math.sin(span(p, 0.5, 0.56) * Math.PI) * 0.035;
    const reach = Math.min(vw * 0.24, vh * 0.34);
    const x = (roll - back) * reach;
    const dir = Math.min(vh * 0.1, 90);
    const centre = [x, -(roll - back) * dir, hop * vh * 0.9];
    const angle = (roll - back) * (reach / (S * 0.3));
    const spin = qmul(axis(0, 1, 0, angle), axis(1, 0, 0, angle * 0.3));

    let place = mix3(a.p, centre, up);
    place = mix3(place, b.p, down);
    return {
      paper: {
        p: place, q: slerp(ID, spin, up * (1 - down)),
        w: lerp(lerp(a.w, S * lerp(1, 1.4, k), up), b.w, down),
        from: 2, to: 3, mix: smooth(span(p, 0.1, 0.45)), grain: lerp(a.w, b.w, down),
        ink: [3, 4, smooth(span(p, 0.44, 0.58))],
      },
      lift: lerp(10, lerp(36, 17, k) + hop * 260, up * (1 - down)),
      shadow: lerp(0.3, lerp(0.34, 0.5, k) * (1 - hop * 2.4), up * (1 - down)),
      cast: up * (1 - down),
    };
  }

  /** Out of the last gap, over the dusk, and down on the hill, ready to carry an answer. */
  finale(p, m, S, b) {
    const { vw, vh } = m;
    const { parked, pointer: pt } = this;
    foldPlane(this.sheet, 1, 1, 1, 1);
    const unit = [vw / 2, vh / 2, vh];
    const px = (q) => q.map((v, i) => v * unit[i]);
    // Until its landing place scrolls into view, it aims for the bottom of the screen.
    // On a phone the words fill the width, so it leaves the screen above them and comes back in under them.
    const small = vw < 760;
    const spot = [b.p[0], small ? b.p[1] : Math.max(b.p[1], -vh * 0.42), 0];
    const path = small
      ? [[0, 0, 0], ...AROUND.map(px), [vw * 0.95, spot[1] + S * 0.5, -vh * 0.2], [spot[0] + S * 0.55, spot[1] + S * 0.3, -vh * 0.08], spot]
      : [[0, 0, 0], ...HOME.map(px), [spot[0] - S * 0.5, spot[1] + S * 0.42, -vh * 0.12], spot];
    const at = (k) => curve(path, k).p;
    const t = span(p, 0, 0.94);
    const e = 1 - (1 - t) ** 1.3;
    const parkedQ = qmul(axis(0, 0, 1, -0.95 + pt.x * 0.04), axis(1, 0, 0, -0.92 - parked.hover * 0.1 + pt.y * 0.03));
    let pos = at(e);
    let q = slerp(this.steer(at, clamp(e, 0.004, 0.99), vh), parkedQ, smooth(span(t, 0.84, 1)));
    q = slerp(this.bearing(m.air3.to, m.air3, vw, vh), q, smooth(span(t, 0, 0.1)));
    let air = 1 - smooth(span(t, 0.88, 1));
    this.trace(at, 0.02, e - 0.03, smooth(span(t, 0.06, 0.16)) * (1 - smooth(vw < 1180 ? span(t, 0.2, 0.34) : span(p, 0.84, 0.93))) * 0.8); // never through the words

    if (p < 0.9) parked.gone = false;
    if (parked.gone) return { paper: null, shadow: 0, lift: 0, air: 0 };
    if (parked.trip?.kind === "reply") return this.post(parked.trip, spot, parkedQ, S, b.w, m, px);
    if (parked.trip) {
      const { kind, at: began, ms } = parked.trip;
      const k = clamp((this.last - began) / ms);
      const away = kind === "away";
      const legs = [spot, ...(away ? AWAY : LAP).map(px)];
      if (!away) legs.push([spot[0] - S * 0.45, spot[1] + S * 0.3, 0], spot);
      const go = (u) => curve(legs, u).p;
      const u = away ? k ** 1.5 : smooth(k);
      const free = smooth(span(k, 0, 0.12)) * (away ? 1 : 1 - smooth(span(k, 0.88, 1)));
      pos = go(u);
      q = slerp(parkedQ, this.steer(go, clamp(u, 0.004, 0.992), vh), free);
      air = free;
      this.trace(go, 0.02, u - 0.03, free * 0.85);
    }
    return {
      paper: {
        p: pos, q, w: lerp(S, b.w, smooth(span(p, 0.3, 0.92))),
        from: 3, to: 2, mix: 1, grain: m.W, ink: [5, 5, 0],
      },
      lift: 10 + air * 90, shadow: 0.42 - air * 0.16, cast: 1, air: air * 0.9,
    };
  }

  /** A reply on its way: up off the hill, open, written on, folded, and into the mailbox. */
  post(trip, spot, parkedQ, S, small, { vw, vh, W }, px) {
    const k = clamp((this.last - trip.at) / trip.ms);
    const box = trip.mailbox.getBoundingClientRect();
    const home = [box.left + box.width * 0.6 - vw / 2, vh / 2 - (box.top + box.height * 0.26), 0];
    const wide = vw > 1000;
    const read = [wide ? vw * 0.2 : 0, vh * 0.03, 0];
    const page = Math.min(vw * 0.78, (vh * 0.76) / Math.SQRT2, 440);

    const lift = smoother(span(k, 0, 0.16));
    const undo = span(k, 0.1, 0.29), redo = span(k, 0.5, 0.71);
    const f = (a, b, c, d) => 1 - smoother(span(undo, a, b)) * (1 - smoother(span(redo, c, d)));
    foldPlane(this.sheet, f(0.6, 1, 0, 0.35), f(0.38, 0.85, 0.22, 0.55), f(0.18, 0.62, 0.48, 0.8), f(0, 0.4, 0.72, 1));

    const t = span(k, 0.74, 1);
    const path = [read, ...[[wide ? 0.62 : 0.4, 0.34, -0.25], [wide ? 0.3 : -0.3, 0.72, -0.6]].map(px), [home[0] - S * 0.35, home[1] + S * 0.6, 0], home];
    const go = (u) => curve(path, u).p;
    const u = t * t * 0.4 + t * 0.6;
    const flat = smooth(span(k, 0.08, 0.26)) * (1 - smooth(span(k, 0.52, 0.7)));
    const free = smooth(span(t, 0, 0.12));
    let q = slerp(slerp(parkedQ, this.held(1), lift), ID, flat);
    q = slerp(q, this.steer(go, clamp(u, 0.004, 0.992), vh), free);
    this.trace(go, 0.02, u - 0.03, free * (1 - smooth(span(t, 0.8, 1))) * 0.85);
    const held = lerp(small, S * 0.8, lift);
    return {
      paper: {
        p: t > 0 ? go(u) : mix3(spot, read, lift),
        q, w: lerp(lerp(held, page, flat), Math.max(16, box.width * 0.34), smooth(span(t, 0.35, 1))),
        from: 3, to: 2, mix: 1, grain: W, ink: [5, 6, smooth(span(k, 0.02, 0.1))],
      },
      lift: 10 + lift * 60 * (1 - smooth(span(t, 0.7, 1))), shadow: 0.32 * (1 - smooth(span(t, 0.75, 1))), cast: 1,
      rub: undo > 0 && undo < 1 || redo > 0 && redo < 1 ? 1 : 0, air: free,
    };
  }
}
