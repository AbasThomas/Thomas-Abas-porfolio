import { useState } from "react";

/** mulberry32: a tiny seeded random generator. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const N = 24;
const run = (seed) => { const r = seeded(seed); return Array.from({ length: N }, () => r() < 0.22); };

function Row({ label, fails, y }) {
  return (
    <g>
      <text x="0" y={y + 5}>{label}</text>
      {fails.map((f, i) => f
        ? <path key={i} className="fail" d={`M${76 + i * 17} ${y - 5}l10 10m0-10l-10 10`} />
        : <circle key={i} cx={81 + i * 17} cy={y} r="2.6" />)}
    </g>
  );
}

/** Why TimeShift's outages repeat: two separate runs, one seed, the same failures. */
export default function Seed() {
  const [seed, setSeed] = useState(2026);
  const a = run(seed), b = run(seed);
  return (
    <figure className="seed" data-still>
      <figcaption>Two separate runs, one seed. The random failures land in the same places, so a bug found once can be found again.</figcaption>
      <svg viewBox="0 0 484 70" role="img" aria-label={`Two runs from seed ${seed}. Both fail at the same ${a.filter(Boolean).length} of ${N} steps.`}>
        <Row label="Run 1" fails={a} y={16} />
        <Row label="Run 2" fails={b} y={52} />
      </svg>
      <button type="button" className="link" onClick={() => setSeed((s) => (s * 31 + 7) % 9973)}>Try another seed</button>
      <span className="seed-n" aria-live="polite">Seed {seed}</span>
    </figure>
  );
}
