import { EnvFile, FanOut } from "./Drawings";
import Shot from "./Shot";

/** The picture at the top of an opened project, and something that wouldn't stay inside it. */
const extra = {
  davetheoracle: () => <span className="record" aria-hidden="true"><i /></span>,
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
