import Highlighter from "../components/Highlighter";
import { habits, toolbox } from "../data/letter";

export default function Habits() {
  return (
    <div className="ink rest">
      <h2>How I work</h2>
      <p className="lead">You <Highlighter delay={600}>uncrumpled</Highlighter> it. Good. The rules I actually keep were on the page I nearly threw away.</p>
      <ol className="habits">
        {habits.map((h) => <li key={h.rule}><h3>{h.rule}</h3><p>{h.proof}</p></li>)}
      </ol>
      <h3 className="reach">What I reach for</h3>
      <dl className="tools">{toolbox.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{t.items}</dd></div>)}</dl>
    </div>
  );
}
