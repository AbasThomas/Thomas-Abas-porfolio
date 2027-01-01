import { EnvFile, FanOut } from "./Drawings";
import Shot from "./Shot";

const stones = [[166, 128, 26], [424, 108, 20], [1236, 118, 30], [1700, 150, 22], [330, 512, 24], [706, 690, 30], [1118, 512, 20], [1560, 860, 26], [996, 360, 18]];
const bat = (s) => `M50 24L${50 + 8 * s} 17L${50 + 21 * s} 11L${50 + 31 * s} 14L${50 + 50 * s} 29L${50 + 40 * s} 29L${50 + 36 * s} 40L${50 + 28 * s} 32L${50 + 21 * s} 44L${50 + 14 * s} 35L${50 + 5 * s} 47L50 49Z`;

/** The picture at the top of an opened project, and something that wouldn't stay inside it. */
const extra = {
  davetheoracle: () => <span className="record" aria-hidden="true"><i /></span>,
  danitheegreatt: () => (
    <svg className="twinkles" viewBox="0 0 1890 936" aria-hidden="true">
      {stones.map(([x, y, r], i) => <path key={i} style={{ "--wait": `${-(i * 1.37) % 3.6}s` }} d={`M${x} ${y - r}l${r * 0.14} ${r * 0.86}l${r * 0.86} ${r * 0.14}l${-r * 0.86} ${r * 0.14}l${-r * 0.14} ${r * 0.86}l${-r * 0.14} ${-r * 0.86}l${-r * 0.86} ${-r * 0.14}l${r * 0.86} ${-r * 0.14}z`} />)}
    </svg>
  ),
  egertton: () => <svg className="one-bat" viewBox="0 0 100 60" aria-hidden="true"><path d={`${bat(1)}${bat(-1)}M44 26L45 12L50 20L55 12L56 26Z`} /></svg>,
  zaylevelten: () => <span className="stage-lights" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} />)}</span>,
  envvy: EnvFile,
  eventping: () => <span className="slip"><FanOut /></span>,
};

export default function Cutout({ p, eager }) {
  const Extra = extra[p.id];
  return (
    <>
      {p.image && <Shot image={p.image} eager={eager} />}
      {Extra && <Extra />}
    </>
  );
}
