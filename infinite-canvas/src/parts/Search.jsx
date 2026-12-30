import { useEffect, useMemo, useRef, useState } from "react";
import { experiments, habits, person, socials, work } from "../data/content";
import { regions } from "../world/layout";

const entries = [
  ...regions.map((r) => ({ name: r.nav ?? "Home", kind: "Place", words: `${r.title} ${r.id} section`, go: { region: r.id } })),
  ...work.map((p) => ({ name: p.name, kind: "Project", words: `${p.line} ${p.stack} ${p.about}`, go: { project: p.id } })),
  { name: "Résumé", kind: "Link", words: "resume cv download pdf", go: { href: person.resume, download: person.resumeName } },
  { name: "Email", kind: "Link", words: `${person.email} contact hire`, go: { href: `mailto:${person.email}` } },
  ...socials.map((s) => ({ name: s.name, kind: "Link", words: "social profile", go: { href: s.href } })),
  ...habits.map((h, i) => ({ name: h.rule, kind: "Habit", words: h.proof, go: { habit: i } })),
  ...experiments.map((e) => ({ name: e.name, kind: "Experiment", words: e.about, go: { region: "odds" } })),
];
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function find(q) {
  const terms = plain(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return entries.slice(0, 14);
  return entries
    .map((e) => {
      const name = plain(e.name), all = `${name} ${plain(e.kind)} ${plain(e.words)}`;
      if (!terms.every((t) => all.includes(t))) return null;
      return { e, rank: name.startsWith(terms[0]) ? 0 : name.includes(terms[0]) ? 1 : 2 };
    })
    .filter(Boolean).sort((a, b) => a.rank - b.rank).map((r) => r.e).slice(0, 14);
}

export default function Search({ close, choose }) {
  const box = useRef(null), list = useRef(null);
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const found = useMemo(() => find(q), [q]);
  useEffect(() => { const d = box.current; d.showModal(); return () => d.close(); }, []);
  useEffect(() => { list.current?.children[i]?.scrollIntoView({ block: "nearest" }); }, [i]);

  const key = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (found.length) setI((n) => (n + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length);
    } else if (e.key === "Enter" && found[i]) { e.preventDefault(); choose(found[i].go); }
  };
  return (
    <dialog ref={box} className="search" aria-label="Search the canvas" onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => e.target === box.current && close()}>
      <div>
        <input type="text" placeholder="A project, a tool, a place" value={q} autoFocus autoComplete="off" spellCheck="false"
          role="combobox" aria-expanded="true" aria-controls="found" aria-activedescendant={found[i] ? `found-${i}` : undefined} aria-label="Search the canvas"
          onChange={(e) => { setQ(e.target.value); setI(0); }} onKeyDown={key} />
        <ul id="found" role="listbox" ref={list} aria-label="Results">
          {found.map((e, n) => (
            <li key={e.kind + e.name} id={`found-${n}`} role="option" aria-selected={n === i} onPointerMove={() => setI(n)} onClick={() => choose(e.go)}>
              {e.name}<span>{e.kind}</span>
            </li>
          ))}
        </ul>
        {!found.length && <p className="none">Nothing here by that name. Try “Java”, “WhatsApp” or “résumé”.</p>}
      </div>
    </dialog>
  );
}
