import glyphs from "./letters.json";

// One coordinate system for everything: world units, origin top left.
// The whole canvas is composed here first. Regions and objects take their place from this file.

const EM = 2400;
const letter = (ch, x, baseline, em = EM) => {
  const g = glyphs[ch], k = em / 1000;
  return { ch, d: g.d, k, x, y: baseline, w: g.w * k, top: baseline - g.top * k, bottom: baseline + g.bottom * k };
};
const rect = (x, y, w, h) => ({ x, y, w, h });

export const regions = [
  { id: "hello", letter: "T", title: "Thomas", nav: null },
  { id: "work", letter: "m", title: "My work", nav: "My work" },
  { id: "about", letter: "a", title: "About me", nav: "About" },
  { id: "how", letter: "h", title: "How I build", nav: "How I build" },
  { id: "odds", letter: "o", title: "Odds and ends", nav: "Odds and ends" },
  { id: "contact", letter: "s", title: "Say hello", nav: "Contact" },
];

/** Landscape: the name on two lines, read from a laptop. */
export const wide = {
  w: 6900,
  h: 4420,
  home: rect(110, 170, 6700, 4230),
  lines: [
    { name: "ascender", y: 291 }, { name: "x-height", y: 918 }, { name: "baseline", y: 2000 },
    { name: "x-height", y: 2695 }, { name: "baseline", y: 3780 },
  ],
  letters: {
    hello: letter("T", 200, 2000), how: letter("h", 2640, 2000), odds: letter("o", 5400, 2000),
    work: letter("m", 200, 3780), about: letter("a", 4570, 3780), contact: letter("s", 5960, 3780),
  },
  // What the camera frames when you go to a region.
  frames: {
    hello: rect(140, 250, 2440, 1830),
    how: rect(2600, 250, 2560, 1830),
    odds: rect(5180, 240, 1600, 1840),
    work: rect(140, 2170, 4170, 2230),
    about: rect(4400, 2170, 1420, 1960),
    contact: rect(5800, 2170, 1040, 1960),
  },
  objects: {
    portrait: rect(300, 830, 500, 636),
    intro: rect(1130, 800, 1430, 1160),
    habits: rect(3200, 290, 1960, 860),
    seed: rect(4225, 1350, 930, 620),
    odds: rect(5260, 290, 1480, 560),
    curious: rect(5640, 1130, 600, 700),
    timeshift: rect(230, 3910, 1820, 380),
    envvy: rect(470, 2860, 520, 800),
    eventping: rect(1220, 2860, 560, 800),
    oracle: rect(2300, 2230, 1880, 1160),
    passmark: rect(2300, 3490, 1010, 640),
    talentforge: rect(3440, 3490, 740, 640),
    workTitle: rect(200, 2190, 1900, 200),
    about: rect(4440, 2190, 1330, 1900),
    contact: rect(5870, 2190, 930, 1900),
  },
  // Where the blue pencil runs: a habit on the left, the project that shows it on the right.
  // They run down the margins so they never cross the words.
  threads: [
    ["oracle", "M3165 520V1250C3165 1800 3060 1700 3060 2230"],
    ["oracle", "M4185 420V1100C4185 1750 3700 1650 3700 2230"],
    ["timeshift", "M4170 420V1100C4170 1700 2190 1700 2190 2600V3900Q2190 4060 2060 4060"],
    ["passmark", "M3150 900V1250C3150 1900 2235 1850 2235 2500V3600Q2235 3700 2290 3700"],
  ],
};

/** Portrait: the same name on three lines, two letters each. Landmarks only; reading happens in the list. */
const P = 1720;
export const tall = {
  w: 2500,
  h: 4320,
  home: rect(0, 60, 2500, 4240),
  lines: [
    { name: "", y: 176 }, { name: "", y: 1400 }, { name: "", y: 2004 }, { name: "", y: 2780 }, { name: "", y: 3250 }, { name: "", y: 4020 },
  ],
  letters: {
    hello: letter("T", 120, 1400, P), how: letter("h", 1446, 1400, P),
    odds: letter("o", 120, 2780, P), work: letter("m", 1009, 2780, P),
    about: letter("a", 120, 4020, P), contact: letter("s", 1446, 4020, P),
  },
  frames: {
    hello: rect(60, 120, 1300, 1580), how: rect(1380, 120, 1080, 1580),
    odds: rect(60, 1820, 880, 1260), work: rect(960, 1820, 1500, 1260),
    about: rect(60, 3130, 1300, 1170), contact: rect(1380, 3130, 1080, 1170),
  },
};

export const layoutFor = (w, h) => (w < 760 || w / h < 0.95 ? tall : wide);
export const isTall = (layout) => layout === tall;
