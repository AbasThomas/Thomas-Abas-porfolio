/** Two rows of people cut out of paper. Third from the middle, in a green hat, is Thomas. */
const heads = {
  round: <circle cx="0" cy="-58" r="25" />,
  afro: <><circle cx="0" cy="-68" r="39" /><circle cx="0" cy="-52" r="24" /></>,
  bun: <><circle cx="0" cy="-58" r="25" /><circle cx="3" cy="-90" r="13" /></>,
  wrap: <path d="M-25-52C-46-74-34-112-2-108C22-122 50-96 32-72C30-60 26-54 25-52C24-26-24-26-25-52Z" />,
  cap: <path d="M-25-56C-26-92 26-94 26-62L44-58Q42-52 25-53C24-26-24-26-25-56Z" />,
  braids: <><circle cx="0" cy="-58" r="26" /><path d="M-26-60Q-36-20-28 4H-15V-50ZM26-60Q36-20 28 4H15V-50Z" /></>,
};
const back = [[60, "round"], [205, "wrap"], [345, "cap"], [492, "afro"], [640, "round"], [785, "braids"], [930, "bun"], [1075, "round"], [1222, "wrap"], [1370, "afro"], [1515, "round"]];
const front = [[130, "afro"], [290, "round"], [455, "braids"], [610, "wrap"], [770, "hat"], [935, "round"], [1100, "afro"], [1265, "bun"], [1430, "cap"]];
const body = <path d="M-68 60C-68 4-44-14-17-20V-40H17V-20C44-14 68 4 68 60Z" />;

const Row = ({ who, y, k, className }) => (
  <g className={className}>
    {who.map(([x, head], i) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
        <g className="sitter" style={{ animationDelay: `${-(i * 1.7) % 9}s`, animationDuration: `${7 + (i % 4) * 1.3}s` }}>
          {body}
          {head === "hat" ? <>{heads.round}<path className="his-hat" d="M-46-66Q0-52 46-66Q42-76 27-77C27-108 12-114 0-107C-12-114-27-108-27-77Q-42-76-46-66Z" /><path className="his-band" d="M-27-86Q0-76 27-86V-77Q0-67-27-77Z" /></> : heads[head]}
        </g>
      </g>
    ))}
  </g>
);

export default function Audience() {
  return (
    <svg className="audience" viewBox="0 0 1600 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <Row who={back} y={136} k={0.92} className="is-back" />
      <Row who={front} y={182} k={1.12} className="is-front" />
    </svg>
  );
}
