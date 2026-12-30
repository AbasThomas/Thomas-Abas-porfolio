/**
 * Every sound on the page, made on the spot. There are no recordings: paper is
 * short bursts of noise, the sea is noise that breathes, and the notes are a
 * small thumb piano. Nothing exists until someone turns it on.
 *
 * Everything goes to one of three places: `dry`, `room` (the same, with an echo
 * of a small hall behind it) or `side` (which follows the plane from left to right).
 */
let ctx = null, out = null, dry = null, room = null, side = null, noise = null;
let on = false, bed = null, due = 0, noteDue = 0, dropDue = 0, step = 4;
const listeners = new Set();
const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

const filter = (type, f, q = 0.7) => {
  const n = ctx.createBiquadFilter();
  n.type = type;
  n.frequency.value = f;
  n.Q.value = q;
  return n;
};
const level = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; };
const chain = (...n) => { n.reduce((a, b) => a.connect(b)); return n[0]; };
const hiss = () => {
  const s = ctx.createBufferSource();
  s.buffer = noise;
  s.loop = true;
  s.start(0, rand(3));
  return s;
};
const sway = (param, rate, depth) => { const o = ctx.createOscillator(); o.frequency.value = rate; chain(o, level(depth)).connect(param); o.start(rand(0.2)); return o; };

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const { sampleRate: rate } = ctx;
  out = level(0);
  const limit = ctx.createDynamicsCompressor(); // nothing may ever come out as a bang
  limit.threshold.value = -12;
  limit.ratio.value = 10;
  limit.attack.value = 0.002;
  chain(out, filter("highpass", 45), limit, ctx.destination);

  noise = ctx.createBuffer(1, rate * 4, rate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  // The room: two and a bit seconds of fading noise, darker as it goes.
  const hall = ctx.createBuffer(2, rate * 2.2, rate);
  for (let c = 0; c < 2; c++) {
    const h = hall.getChannelData(c);
    let low = 0;
    for (let i = 0; i < h.length; i++) {
      const t = i / h.length;
      low += (Math.random() * 2 - 1 - low) * (0.75 - 0.6 * t);
      h[i] = low * (1 - t) ** 3.2;
    }
  }
  const echo = ctx.createConvolver();
  echo.buffer = hall;
  dry = level(1);
  dry.connect(out);
  room = level(1);
  room.connect(out);
  chain(room, level(0.32), echo, out);
  const pan = ctx.createStereoPanner();
  side = level(1);
  chain(side, pan, dry);
  chain(pan, level(0.4), room);

  // Paper has a body: it rings a little around these pitches.
  const sheet = filter("peaking", 950, 1.2), snap = filter("peaking", 3300, 1.4);
  sheet.gain.value = 5;
  snap.gain.value = 6;
  chain(sheet, snap, side);
  const rub = level(), rubTone = filter("bandpass", 2400, 0.55);
  chain(hiss(), rubTone, rub, sheet);

  // Air: a low rush, and a thin whistle that only shows up at speed.
  const rush = level(), rushTone = filter("bandpass", 320, 0.6), whistle = level(), whistleTone = filter("bandpass", 1250, 5);
  chain(hiss(), rushTone, rush, side);
  chain(hiss(), whistleTone, whistle, side);
  sway(rushTone.frequency, 0.23, 90);
  sway(whistleTone.frequency, 0.37, 260);

  // The sea: two swells that never quite line up, and a little foam on top.
  const sea = level(), swellA = level(0.55), swellB = level(0.45), foam = level(0.16);
  chain(hiss(), filter("lowpass", 420), swellA, sea);
  chain(hiss(), filter("lowpass", 760), swellB, sea);
  chain(hiss(), filter("bandpass", 2600, 0.4), foam, sea);
  sway(swellA.gain, 0.11, 0.4);
  sway(swellB.gain, 0.073, 0.36);
  sway(foam.gain, 0.11, 0.13);
  sea.connect(room);

  const rain = level();
  chain(hiss(), filter("highpass", 900), filter("lowpass", 6200), rain, dry);

  // Three crickets at different distances.
  const night = level();
  night.connect(room);
  for (const [pitch, trill, call, x, near] of [[4150, 29, 0.61, -0.6, 1], [4620, 25, 0.43, 0.65, 0.7], [3880, 33, 0.29, 0.1, 0.35]]) {
    const tone = ctx.createOscillator(), a = level(0.5), b = level(0.5), place = ctx.createStereoPanner();
    tone.frequency.value = pitch;
    place.pan.value = x;
    chain(tone, a, b, level(near), place, night);
    tone.start();
    sway(a.gain, trill, 0.5);
    const call1 = ctx.createOscillator();
    call1.type = "square";
    call1.frequency.value = call;
    const soften = filter("lowpass", 6);
    chain(call1, level(0.5), soften);
    soften.connect(b.gain);
    call1.start();
  }
  bed = { pan, sheet, rub, rubTone, rush, rushTone, whistle, sea, rain, night };
}

/** Moves a level towards a value without a click. */
const to = (param, v, time = 0.2) => param.setTargetAtTime(v, ctx.currentTime, time);

/** A shaped piece of noise. `sweep` slides the filter from one pitch through the others. */
function burst(at, { type = "bandpass", sweep, q = 1, loud, long, attack = 0.003, into }) {
  const s = ctx.createBufferSource(), f = filter(type, sweep[0], q), g = level(0);
  s.buffer = noise;
  sweep.forEach((p, i) => { if (i) f.frequency.exponentialRampToValueAtTime(p, at + (long * i) / (sweep.length - 1)); });
  f.frequency.setValueAtTime(sweep[0], at);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(loud, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + long);
  chain(s, f, g, into ?? bed.sheet);
  s.start(at, rand(3), long + 0.03);
}
/** A fibre giving way. Most are tiny and a few are loud, which is what makes it paper. */
const crackle = (at, size = 1) => burst(at, { sweep: [rand(1400, 6500)], q: rand(0.6, 2.4), loud: Math.min(2.6, 0.22 / (rand(0.06, 1) + 0.03)) * size, long: rand(0.006, 0.028), attack: 0.0008 });

/** One tine of the thumb piano. */
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26, 783.99, 880];
function tine(n, at, loud = 0.2, x = 0) {
  const f = SCALE[Math.max(0, Math.min(SCALE.length - 1, n))], place = ctx.createStereoPanner();
  place.pan.value = x;
  place.connect(room);
  for (const [k, amount, long] of [[1, 1, 1.9], [2.01, 0.16, 0.7], [5.42, 0.13, 0.16], [8.9, 0.05, 0.07]]) {
    const o = ctx.createOscillator(), g = level(0);
    o.frequency.value = f * k * (1 + rand(-0.0015, 0.0015));
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(loud * amount, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + long * (330 / f) ** 0.35);
    chain(o, g, place);
    o.start(at);
    o.stop(at + long * 1.4);
  }
  burst(at, { sweep: [1900], q: 1.5, loud: loud * 0.5, long: 0.018, into: place }); // the thumbnail
}
const phrase = (notes, gap, loud) => notes.forEach((n, i) => tine(n, ctx.currentTime + 0.03 + i * gap + rand(0.012), loud * rand(0.85, 1), rand(-0.35, 0.35)));
const thud = (loud) => {
  const t = ctx.currentTime, o = ctx.createOscillator(), g = level(0);
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(62, t + 0.1);
  g.gain.setValueAtTime(loud, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
  chain(o, g, room);
  o.start(t);
  o.stop(t + 0.2);
};

const CUES = {
  /** A thumbnail run along a fold. */
  crease() {
    const t = ctx.currentTime;
    burst(t, { sweep: [1100, 2300, 4300], q: 1.1, loud: 0.95, long: 0.3, attack: 0.06 });
    for (let i = 0; i < 13; i++) crackle(t + rand(0.28), 0.8);
    burst(t + 0.27, { sweep: [700, 420], q: 1.2, loud: 0.9, long: 0.06 });
  },
  /** The flap, or a panel, swinging open. */
  open() {
    const t = ctx.currentTime;
    burst(t, { sweep: [600, 1900, 900], q: 0.8, loud: 0.75, long: 0.36, attack: 0.12 });
    for (let i = 0; i < 8; i++) crackle(t + rand(0.1, 0.34), 0.7);
  },
  /** The letter sliding out. */
  slide() { burst(ctx.currentTime, { sweep: [1700, 2600, 3400], q: 0.7, loud: 0.7, long: 0.55, attack: 0.2 }); },
  scrunch() {
    const t = ctx.currentTime;
    for (let i = 0; i < 46; i++) crackle(t + rand(0.5) ** 1.3, 1.1);
    burst(t, { sweep: [900, 2600, 1300], q: 0.6, loud: 0.8, long: 0.5, attack: 0.1 });
  },
  /** Leaving the hand. */
  throw() {
    const t = ctx.currentTime;
    burst(t, { sweep: [240, 980, 300], q: 0.9, loud: 2.2, long: 1.15, attack: 0.28, into: side });
    burst(t + 0.05, { sweep: [900, 2600, 800], q: 1.4, loud: 0.5, long: 0.8, attack: 0.22, into: side });
    phrase([3, 5, 7, 8], 0.11, 0.16);
  },
  tap() { thud(0.45); burst(ctx.currentTime, { sweep: [1500], q: 1.4, loud: 0.5, long: 0.03, into: room }); },
};

document.addEventListener("visibilitychange", () => {
  if (!ctx || !on) return;
  if (document.hidden) ctx.suspend(); else ctx.resume();
});

export const sound = {
  get on() { return on; },
  subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
  async toggle() {
    if (!ctx) build();
    on = !on;
    listeners.forEach((f) => f());
    if (on) {
      await ctx.resume();
      phrase([1, 3, 5], 0.13, 0.2);
    } else setTimeout(() => { if (!on) ctx.suspend(); }, 900);
    to(out.gain, on ? 0.72 : 0, 0.12);
  },
  /**
   * Called with every drawn frame. paper, air: how much of each is moving. pan: where the plane is.
   * late, wet, sea: how much night, rain and water there is to hear, moving or not.
   */
  hear({ paper = 0, air = 0, pan = 0, late = 0, wet = 0, sea = 0 }) {
    if (!on) return;
    const t = ctx.currentTime, rub = Math.min(1, paper), rush = Math.min(1, air);
    to(bed.pan.pan, Math.max(-0.75, Math.min(0.75, pan * 0.75)), 0.08);
    to(bed.rub.gain, rub * rand(0.05, 0.2), 0.03);
    to(bed.rubTone.frequency, 1700 + rub * 1500 + rand(500), 0.05);
    if (rub > 0.04 && t > due) {
      const n = 1 + Math.floor(rand(3) * rub);
      for (let i = 0; i < n; i++) crackle(t + rand(0.03), 0.35 + rub * 0.5);
      due = t + rand(0.008, 0.06) / (0.35 + rub);
    }
    to(bed.rush.gain, rush ** 1.3 * 0.7, 0.22);
    to(bed.rushTone.frequency, 230 + rush * 480, 0.3);
    to(bed.whistle.gain, Math.max(0, rush - 0.45) * 0.16, 0.3);
    to(bed.sea.gain, sea * 0.12, 0.9);
    to(bed.rain.gain, wet * 0.085, 0.6);
    to(bed.night.gain, late * 0.065, 0.9);
    // A loose tune, one note at a time, for as long as the plane keeps moving.
    if (rush > 0.3 && t > noteDue) {
      step = Math.max(1, Math.min(9, step + [-2, -1, -1, 1, 1, 2, 3][Math.floor(rand(7))]));
      if (noteDue) tine(step, t + 0.01, rand(0.07, 0.12), pan * 0.5);
      noteDue = t + [0.42, 0.42, 0.63, 0.84, 1.26][Math.floor(rand(5))];
    }
    if (wet > 0.2 && t > dropDue) {
      const o = ctx.createOscillator(), g = level(0), f = rand(700, 1900);
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.04);
      g.gain.setValueAtTime(rand(0.015, 0.05) * wet, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      chain(o, g, room);
      o.start(t);
      o.stop(t + 0.08);
      dropDue = t + rand(0.05, 0.3);
    }
  },
  cue(name) { if (on) CUES[name](); },
  /** The page lying down on the desk. */
  land() {
    if (!on) return;
    thud(0.4);
    burst(ctx.currentTime, { sweep: [1300, 500], q: 0.7, loud: 0.55, long: 0.13 });
  },
  /** Every chapter has its own three notes, climbing as the letter gets nearer. */
  chapter(i) { if (on) phrase([[1, 3, 5], [2, 4, 6], [3, 5, 8], [2, 5, 7], [4, 3, 1], [3, 6, 5], [5, 4, 2], [4, 6, 9], [5, 8, 10]][i % 9], 0.16, 0.17); },
  home() { if (on) phrase([3, 5, 6, 8, 10], 0.15, 0.2); },
  /** The pen, for each stroke of the signature: a scratch that stutters with the grain. */
  pen(strokes) {
    if (!on) return;
    for (const { start, time } of strokes) {
      const t = ctx.currentTime + start;
      burst(t, { sweep: [2500, 3600, 2800], q: 1.1, loud: 0.42, long: time * 1.1, attack: time * 0.3, into: dry });
      burst(t, { sweep: [650, 820], q: 2, loud: 0.3, long: 0.05, into: dry }); // nib meets paper
      for (let k = 0; k < time * 34; k++) burst(t + rand(time), { sweep: [rand(2600, 5200)], q: 2, loud: rand(0.1, 0.5), long: 0.012, into: dry });
    }
  },
};
