/** ORACLE's order of play, drawn from its README: investigate, debate, verdict, futures. */
const five = ["Strategist", "Advocate", "Researcher", "Skeptic", "Red Team"];
const futures = ["Optimistic", "Baseline", "Adverse"];

export default function Council() {
  return (
    <figure className="council">
      <svg viewBox="0 0 640 230" role="img" aria-label="Five specialists report to a Judge. The Skeptic and Red Team also challenge the others. The Judge's ruling goes to a Simulator, which branches into optimistic, baseline and adverse futures.">
        <g className="wire">
          {five.map((n, i) => <path key={n} d={`M112 ${27 + i * 44}C200 ${27 + i * 44} 210 115 292 115`} />)}
          <path d="M348 115H424" />
          {futures.map((n, i) => <path key={n} d={`M500 115C535 115 530 ${49 + i * 66} 560 ${49 + i * 66}`} />)}
        </g>
        <g className="attack">
          <path d="M8 159C-4 120 -4 70 8 32" /><path d="M8 203C-22 150 -22 100 4 74" />
          <path d="M3 41L8 31L15 39" /><path d="M-3 82L5 73L10 83" />
        </g>
        <g className="names">
          {five.map((n, i) => <text key={n} x="16" y={32 + i * 44}>{n}</text>)}
          <text x="320" y="120" textAnchor="middle">Judge</text>
          <text x="462" y="120" textAnchor="middle">Simulator</text>
          {futures.map((n, i) => <text key={n} x="566" y={54 + i * 66}>{n}</text>)}
        </g>
      </svg>
      <figcaption>The red lines are the two whose whole job is to disagree.</figcaption>
    </figure>
  );
}
