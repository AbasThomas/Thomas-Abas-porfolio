/** Drawings of how three projects work. Each one shows a mechanism, not a screenshot. */

const five = ["Strategist", "Advocate", "Researcher", "Skeptic", "Red Team"];
const futures = ["Optimistic", "Baseline", "Adverse"];

export function Council() {
  return (
    <figure className="drawing">
      <svg viewBox="-26 0 676 226" role="img" aria-label="Five specialists report to a Judge. The Skeptic and the Red Team also challenge the others. The ruling goes to a Simulator, which branches into optimistic, baseline and adverse futures.">
        {five.map((n, i) => <path key={n} d={`M112 ${27 + i * 44}C200 ${27 + i * 44} 210 115 292 115`} />)}
        <path d="M348 115H424" />
        {futures.map((n, i) => <path key={n} d={`M500 115C535 115 530 ${49 + i * 66} 560 ${49 + i * 66}`} />)}
        <g className="blue"><path d="M8 159C-4 120 -4 70 8 32" /><path d="M8 203C-22 150 -22 100 4 74" /><path d="M3 41L8 31L15 39" /><path d="M-3 82L5 73L10 83" /></g>
        {five.map((n, i) => <text key={n} x="16" y={32 + i * 44}>{n}</text>)}
        <text x="320" y="120" textAnchor="middle">Judge</text>
        <text x="462" y="120" textAnchor="middle">Simulator</text>
        {futures.map((n, i) => <text key={n} x="566" y={54 + i * 66}>{n}</text>)}
      </svg>
      <figcaption>The blue arrows are the two agents whose job is to disagree.</figcaption>
    </figure>
  );
}

const keys = ["DATABASE_URL", "JWT_SECRET", "SMTP_PASSWORD", "STORAGE_KEY", "WEBHOOK_SECRET"];
/** What Envvy does to a file: values sealed, versions kept. */
export function EnvFile() {
  return (
    <svg className="envfile" viewBox="0 0 260 330" role="img" aria-label="An illustration of an environment file. Every value is sealed, and three saved versions run down the side.">
      <path className="paper" d="M.5 .5H214L259.500 46V329.500H.5Z" />
      <path className="fold" d="M214 .5V46H259.500" />
      <text className="name" x="22" y="40">.env</text>
      {keys.map((k, i) => (
        <g key={k} transform={`translate(22 ${78 + i * 36})`}>
          <text>{k}</text>
          <rect x="0" y="7" width={[178, 132, 104, 150, 122][i]} height="9" />
        </g>
      ))}
      <g className="versions" transform="translate(0 288)">
        <path d="M28 0H170" /><circle cx="28" r="4" /><circle cx="99" r="4" /><circle className="now" cx="170" r="6" />
        <text x="22" y="23">v1</text><text x="93" y="23">v2</text><text x="163" y="23">v3</text>
      </g>
    </svg>
  );
}

const channels = ["WhatsApp", "Telegram", "Discord", "Gmail"];
/** What Eventping does with one reminder. */
export function FanOut() {
  return (
    <svg className="fanout" viewBox="0 0 270 330" role="img" aria-label="One reminder goes through a scheduler and out to WhatsApp, Telegram, Discord and Gmail.">
      <text x="4" y="18">One reminder</text>
      <circle cx="12" cy="40" r="7" className="now" />
      <path d="M12 47V66" />
      {channels.map((c, i) => (
        <g key={c}>
          <path d={`M12 ${i ? 66 + (i - 1) * 68 : 66}V${84 + i * 68}Q12 ${104 + i * 68} 32 ${104 + i * 68}H118`} />
          <circle cx="124" cy={104 + i * 68} r="4" />
          <text x="140" y={110 + i * 68}>{c}</text>
        </g>
      ))}
    </svg>
  );
}
