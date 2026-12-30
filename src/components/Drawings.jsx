/** Drawings of how two projects work. Each shows a mechanism, not a screenshot. */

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
