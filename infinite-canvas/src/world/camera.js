// The camera: a centre point in world units and a zoom. Nothing here knows about React.
// Pan, wheel, pinch and flights all write to the same three numbers, and one frame loop draws them.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Smooth path between two views, after van Wijk and Nuij (2003): pull back, travel, settle. */
function flight(a, b, span) {
  const rho = 1.25, w0 = span / a.z, w1 = span / b.z;
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  if (d < 1e-3 * Math.min(w0, w1)) {
    const S = Math.log(w1 / w0) / rho;
    return { S: Math.abs(S), at: (t) => ({ x: a.x + dx * t, y: a.y + dy * t, z: span / (w0 * Math.exp(rho * S * t)) }) };
  }
  const r2 = rho * rho;
  const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d * d) / (2 * w0 * r2 * d);
  const b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d * d) / (2 * w1 * r2 * d);
  const r0 = Math.asinh(-b0), S = (Math.asinh(-b1) - r0) / rho;
  return {
    S,
    at(t) {
      const s = t * S * rho + r0;
      const u = (w0 / (r2 * d)) * (Math.cosh(r0) * Math.tanh(s) - Math.sinh(r0));
      return { x: a.x + u * dx, y: a.y + u * dy, z: (span * Math.cosh(s)) / (w0 * Math.cosh(r0)) };
    },
  };
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class Camera {
  constructor(viewport, { onFrame, onDrag }) {
    this.el = viewport;
    this.onFrame = onFrame;
    this.onDrag = onDrag;
    this.world = { w: 1, h: 1, home: { x: 0, y: 0, w: 1, h: 1 } };
    this.inset = { top: 0, bottom: 0 };
    this.x = this.y = 0;
    this.z = 0.2;
    this.goal = null;       // wheel and button zoom ease towards this
    this.fly = null;
    this.glide = null;      // what is left of a drag
    this.raf = 0;
    this.pointers = new Map();
    this.off = [];
    const on = (t, k, f, o) => { t.addEventListener(k, f, o); this.off.push(() => t.removeEventListener(k, f, o)); };
    on(viewport, "pointerdown", this.down);
    on(window, "pointermove", this.move);
    on(window, "pointerup", this.up);
    on(window, "pointercancel", this.up);
    on(viewport, "wheel", this.wheel, { passive: false });
    on(viewport, "dblclick", this.dbl);
    // The browser scrolls focused things into view by itself, which would fight the camera.
    on(viewport, "scroll", () => { viewport.scrollLeft = viewport.scrollTop = 0; });
    on(viewport, "gesturestart", (e) => e.preventDefault());
    on(viewport, "click", (e) => { if (this.dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    on(viewport, "dragstart", (e) => e.preventDefault());
  }

  destroy() { this.off.forEach((f) => f()); cancelAnimationFrame(this.raf); this.raf = 0; }

  size(vw, vh, world, inset) {
    Object.assign(this, { vw, vh, world, inset });
    this.minZ = this.fit(world.home, 0).z * 0.82;
    this.maxZ = 2.4;
  }
  get midY() { return this.inset.top + (this.vh - this.inset.top - this.inset.bottom) / 2; }
  get reduced() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  /** The view that frames a rectangle. If that would make it too small to read, stop at minZ and start from its top left. */
  fit(r, pad = 24, maxZ = 1, minZ = 0) {
    const w = this.vw - pad * 2, h = this.vh - this.inset.top - this.inset.bottom - pad * 2;
    const z = Math.max(Math.min(w / r.w, h / r.h, maxZ), minZ);
    return { x: r.x + Math.min(r.w, w / z) / 2, y: r.y + Math.min(r.h, h / z) / 2, z };
  }
  toWorld(sx, sy) { return { x: this.x + (sx - this.vw / 2) / this.z, y: this.y + (sy - this.midY) / this.z }; }

  bound(v) {
    const z = clamp(v.z, this.minZ, this.maxZ);
    const axis = (c, size, view) => {
      const half = view / 2 / z, slack = half * 0.6;
      return size < half * 2 ? clamp(c, size / 2 - slack, size / 2 + slack) : clamp(c, half - slack, size - half + slack);
    };
    return { x: axis(v.x, this.world.w, this.vw), y: axis(v.y, this.world.h, this.vh - this.inset.top - this.inset.bottom), z };
  }

  set(v) { Object.assign(this, this.bound(v)); this.wake(); }

  goTo(view, { instant = false } = {}) {
    this.goal = this.glide = null;
    const to = this.bound(view);
    if (instant || this.reduced) { this.fly = null; Object.assign(this, to); return this.wake(); }
    const f = flight({ x: this.x, y: this.y, z: this.z }, to, Math.max(this.vw, this.vh));
    this.fly = { ...f, to, t0: performance.now(), ms: clamp(f.S * 620, 420, 1350) };
    this.wake();
  }

  zoomAt(sx, sy, factor, smooth = true) {
    this.fly = this.glide = null;
    const from = this.goal?.z ?? this.z;
    const z = clamp(from * factor, this.minZ, this.maxZ);
    if (smooth && !this.reduced) this.goal = { sx, sy, z, p: this.toWorld(sx, sy) };
    else { this.goal = null; this.pin(sx, sy, this.toWorld(sx, sy), z); }
    this.wake();
  }
  /** Zoom while one world point stays under one screen point. */
  pin(sx, sy, p, z) {
    Object.assign(this, this.bound({ x: p.x - (sx - this.vw / 2) / z, y: p.y - (sy - this.midY) / z, z }));
  }
  pan(dx, dy) {
    this.fly = this.goal = this.glide = null;
    this.set({ x: this.x + dx / this.z, y: this.y + dy / this.z, z: this.z });
  }
  /** One arrow key press. Holding the key keeps the push going. */
  nudge(dx, dy) {
    if (this.reduced) return this.pan(dx * 120, dy * 120);
    this.fly = this.goal = null;
    this.glide = { vx: -dx * 1000, vy: -dy * 1000 };
    this.wake();
  }

  wake() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } }
  tick = (now) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    let busy = false;
    if (this.fly) {
      const t = clamp((now - this.fly.t0) / this.fly.ms, 0, 1);
      if (t < 1) { Object.assign(this, this.fly.at(ease(t))); busy = true; }
      else { Object.assign(this, this.fly.to); this.fly = null; }
    } else if (this.goal) {
      const g = this.goal, z = this.z * Math.exp(Math.log(g.z / this.z) * (1 - Math.exp(-dt * 16)));
      const done = Math.abs(z / g.z - 1) < 0.002;
      this.pin(g.sx, g.sy, g.p, done ? g.z : z);
      if (done) this.goal = null; else busy = true;
    } else if (this.glide) {
      const g = this.glide, k = Math.exp(-dt * 7);
      Object.assign(this, this.bound({ x: this.x - (g.vx * dt) / this.z, y: this.y - (g.vy * dt) / this.z, z: this.z }));
      g.vx *= k; g.vy *= k;
      if (Math.hypot(g.vx, g.vy) > 12) busy = true; else this.glide = null;
    }
    this.onFrame(this);
    this.raf = busy ? requestAnimationFrame(this.tick) : 0;
  };
  get flying() { return !!this.fly; }

  /* input */

  down = (e) => {
    if (e.button > 1 || e.target.closest("[data-still], input, textarea, select")) return;
    this.dragged = false;
    this.glide = this.goal = null;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
    this.trail = [];
    if (this.pointers.size === 2) { this.fly = null; this.startDrag(); this.pinch = this.spread(); }
  };
  startDrag() {
    this.dragged = true;
    this.fly = null;
    for (const id of this.pointers.keys()) try { this.el.setPointerCapture(id); } catch { /* already released */ }
    this.onDrag(true);
  }
  spread() {
    const [a, b] = [...this.pointers.values()];
    return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }
  move = (e) => {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!this.dragged) {
      if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < (e.pointerType === "mouse" ? 5 : 10)) return;
      this.startDrag();
    }
    p.x = e.clientX; p.y = e.clientY;
    if (this.pointers.size >= 2) {
      const n = this.spread(), o = this.pinch;
      const at = this.toWorld(o.x, o.y);
      this.pin(n.x, n.y, at, clamp(this.z * (n.d / o.d), this.minZ, this.maxZ));
      this.pinch = n;
      return this.wake();
    }
    this.trail.push({ t: performance.now(), dx, dy });
    this.set({ x: this.x - dx / this.z, y: this.y - dy / this.z, z: this.z });
  };
  up = (e) => {
    if (!this.pointers.delete(e.pointerId)) return;
    if (this.pointers.size) { this.trail = []; return; }
    this.pinch = null;
    if (!this.dragged) return;
    this.onDrag(false);
    const now = performance.now(), recent = this.trail.filter((s) => now - s.t < 90);
    if (recent.length > 1 && !this.reduced) {
      const span = Math.max(16, now - recent[0].t) / 1000;
      const cap = (v) => clamp(v, -1800, 1800);
      this.glide = { vx: cap(recent.reduce((s, r) => s + r.dx, 0) / span) * 0.6, vy: cap(recent.reduce((s, r) => s + r.dy, 0) / span) * 0.6 };
      this.wake();
    }
    // The click that ends a drag comes right after this. Let it be swallowed, then forget.
    setTimeout(() => { if (!this.pointers.size) this.dragged = false; }, 0);
  };

  wheel = (e) => {
    const scroller = e.target.closest("[data-scroll]");
    if (scroller && !e.ctrlKey) {
      if (scroller.scrollHeight > scroller.clientHeight + 1) return; // let it scroll
    }
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? this.vh : 1;
    const dx = e.deltaX * unit, dy = e.deltaY * unit;
    // A pinch arrives as ctrl + wheel. A mouse wheel arrives in big vertical notches. Everything else is a trackpad.
    const now = performance.now();
    if (now - (this.wheelAt ?? 0) > 220) {
      this.mouseWheel = e.deltaMode !== 0 || (dx === 0 && Math.abs(dy) >= 80 && Math.abs((e.wheelDeltaY ?? 0) % 120) === 0);
    }
    this.wheelAt = now;
    if (e.ctrlKey || e.metaKey) this.zoomAt(e.clientX, e.clientY, Math.exp(-clamp(dy, -60, 60) * 0.01), Math.abs(dy) > 40);
    else if (this.mouseWheel) this.zoomAt(e.clientX, e.clientY, Math.exp(-clamp(dy, -240, 240) * 0.0021));
    else this.pan(dx, dy);
  };
  dbl = (e) => {
    if (e.target.closest("button, a, [data-still], input, textarea")) return;
    this.zoomAt(e.clientX, e.clientY, e.shiftKey ? 0.5 : 2);
  };
}
