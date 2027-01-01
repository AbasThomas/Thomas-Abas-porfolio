import { useMemo } from "react";
import { Bats, Stones } from "./Flock";

/**
 * A project's picture on the route. Every one arrives in its own way, and something in it won't stay in the frame.
 * `--o` runs from 0 to 1 as the picture scrolls in (see `useArrivals`); everything here is drawn from that number.
 * Measurements inside a picture are percentages of the picture, so they hold at any size.
 */
const Copy = ({ p, className = "" }) => <span className={`world ${className}`} aria-hidden="true"><img src={p.image.src} alt="" width={p.image.w} height={p.image.h} loading="lazy" decoding="async" /></span>;

/* ORACLE: two paper doors. "Let them in." */
const Doors = () => (
  <span className="doors" aria-hidden="true"><i><b>ORA</b></i><i><b>CLE</b></i></span>
);
const Orb = () => <img className="orb" src="/assets/work/oracle-orb.webp" width="476" height="476" alt="" loading="lazy" />;

/* PennyPal: the phone comes up through the picture, and the change goes everywhere. */
const spots = [[4, 18, 5.6], [13, -5, 3.6], [24, 92, 6.8], [33, 6, 3], [36, 104, 4.4], [62, 101, 5.4], [66, -4, 4.6], [77, 88, 3.4], [86, 9, 6.4], [97, 34, 4.4], [101, 78, 7], [-2, 66, 6.6], [9, 88, 3.8], [92, 58, 2.8]];
function Coins() {
  const coins = useMemo(() => spots.map(([x, y, s], i) => ({ "--x": x, "--y": y, "--s": s, "--turn": `${(i * 67) % 180}deg`, "--lean": `${((i * 53) % 90) - 45}deg`, "--wait": `${-(i * 0.7) % 6}s` })), []);
  return coins.map((style, i) => (
    <i key={i} className="coin" style={style}><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="29" /><circle className="in" cx="30" cy="30" r="22" /><path d="M22 42V18L38 42V18M17 27H43M17 33H43" /></svg></i>
  ));
}
const Phone = () => <><Coins /><img className="phone" src="/assets/work/pennypal-phone.webp" width="362" height="734" alt="" loading="lazy" /></>;

/* TimeShift: a hand sweeps the picture in, and the dial carries on underneath it. */
const ticks = Array.from({ length: 23 }, (_, i) => 36 + i * 4.9);
const Dial = () => (
  <svg className="dial-below" viewBox="0 0 1890 1230" aria-hidden="true">
    <path className="rim" pathLength="1" d="M1350 954A505 505 0 0 1 549 954" />
    {ticks.map((a) => { const t = (a * Math.PI) / 180, x = Math.cos(t), y = Math.sin(t); return <path key={a} d={`M${949.5 + 470 * x} ${644 + 470 * y}L${949.5 + 486 * x} ${644 + 486 * y}`} />; })}
    <circle cx="949.5" cy="1149" r="11" /><circle cx="1230" cy="1064" r="11" />
  </svg>
);

/* SnapID does to its own picture what it does to yours: finds the photo, lifts it out, sets it straight. */
const Photo = () => <><i className="hole-in-form" /><i className="scan" /><span className="photo"><img src="/assets/work/snapid-photo.webp" width="159" height="203" alt="" loading="lazy" /></span></>;

/* BOLAPSD: a shutter for each colour of the polo, and he steps over the edge. */
const Shutters = () => <span className="shutters" aria-hidden="true">{["Red", "Blue", "Green", "Black"].map((c, i) => <i key={c} style={{ "--i": i }}>{c}</i>)}</span>;
const Model = () => <img className="model" src="/assets/work/bolapsd-model.webp" width="432" height="754" alt="" loading="lazy" />;

/* Dave The Oracle: a gatefold sleeve, with the record sliding out of it. */
const Gatefold = ({ p }) => <span className="gate" aria-hidden="true"><span className="gate-face"><Copy p={p} /></span><span className="gate-back" /></span>;
const Record = () => <span className="record"><i /></span>;

/* DaniTheeGreatt: black velvet, then him, then four thousand stones poured into his name. */
const Velvet = () => <span className="world velvet" aria-hidden="true"><img src="/assets/work/danitheegreatt-him.webp" width="832" height="849" alt="" loading="lazy" /><Stones /></span>;

/* Egertton: his glasses come on in the dark, and the bats on the wall take it as a sign. */
const RedNight = () => <span className="world red-night" aria-hidden="true"><i /><img src="/assets/work/egertton-lenses.webp" width="244" height="150" alt="" loading="lazy" /></span>;

/* Zaylevelten: five banners drop in, then the lights find them. */
const Banners = ({ p }) => <span className="banners" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ "--i": i }}><Copy p={p} /></span>)}</span>;
const Lights = () => <span className="stage-lights" aria-hidden="true"><i /><i /><i /></span>;

// Under the picture, inside its frame, and over the edge.
const parts = {
  oracle: { over: [Doors, Orb] },
  pennypal: { over: [Phone] },
  timeshift: { over: [Dial] },
  snapid: { over: [Photo] },
  bolapsd: { inside: [Shutters], over: [Model] },
  davetheoracle: { under: [Record], over: [Gatefold] },
  danitheegreatt: { inside: [Velvet] },
  egertton: { inside: [RedNight], over: [Bats] },
  zaylevelten: { inside: [Banners, Lights] },
};

export default function Scene({ p }) {
  const { under = [], inside = [], over = [] } = parts[p.id] ?? {};
  const draw = (list) => list.map((Part, i) => <Part key={i} p={p} />);
  return (
    <>
      {under.length > 0 && <span className="edge is-under" aria-hidden="true">{draw(under)}</span>}
      <span className="print">
        <span className="frame">
          <span className="world is-main"><img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} loading="lazy" decoding="async" /></span>
          {draw(inside)}
        </span>
      </span>
      {over.length > 0 && <span className="edge" aria-hidden="true"><span className="world">{draw(over)}</span></span>}
    </>
  );
}
