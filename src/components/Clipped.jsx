/** A company's card, held to the page with a paperclip. */
const cards = {
  "pxxl.app": { href: "https://pxxl.app", el: <><img src="/assets/logos/pxxl.webp" width="475" height="351" alt="" /><span>pxxl.app</span></> },
  "AfriStay Global": { href: "https://www.afristayglobal.com", className: "is-afristay", el: <img src="/assets/logos/afristay-white.png" width="405" height="140" alt="AfriStay Global" /> },
};

export default function Clipped({ org, otherwise = null }) {
  const c = cards[org];
  if (!c) return otherwise;
  return (
    <a className={`clipped ${c.className ?? ""}`} href={c.href} target="_blank" rel="noreferrer">
      <span className="clipped-card">{c.el}</span>
      <svg className="clipped-clip" viewBox="0 0 30 76" aria-hidden="true"><path d="M9 26V60A6.500 6.500 0 0 0 22 60V14A9.500 9.500 0 0 0 3 14V58" /></svg>
    </a>
  );
}
