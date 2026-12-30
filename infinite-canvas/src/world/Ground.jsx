import { memo } from "react";
import { regions } from "./layout";

/** Everything drawn underneath: the six letters, the lettering guides and the pencil threads. */
export default memo(function Ground({ layout }) {
  return (
    <svg className="ground" viewBox={`0 0 ${layout.w} ${layout.h}`} width={layout.w} height={layout.h} aria-hidden="true">
      <g className="guides">
        {layout.lines.map((l) => (
          <g key={l.y}>
            <path pathLength="1" d={`M-9000 ${l.y}H${layout.w + 9000}`} />
            {l.name && <text x="24" y={l.y - 14}>{l.name}</text>}
          </g>
        ))}
      </g>
      {regions.map((r, i) => {
        const l = layout.letters[r.id];
        return <path key={r.id} className="letter" data-region={r.id} style={{ "--i": i }} d={l.d} transform={`translate(${l.x} ${l.y}) scale(${l.k})`} />;
      })}
      {layout.threads && (
        <g className="threads">
          {layout.threads.map(([to, d]) => <path key={d} data-to={to} pathLength="1" d={d} />)}
        </g>
      )}
    </svg>
  );
});
