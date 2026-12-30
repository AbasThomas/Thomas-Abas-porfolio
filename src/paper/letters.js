/** Handwriting drawn onto paper while the page runs: the address, and the visitor's reply. */
const HAND = '"La Belle Aurore"';
const PEN = "#1f3f52";

const image = async (src) => {
  const i = new Image();
  i.src = src;
  await i.decode();
  return i;
};
const fonts = (...list) => Promise.all(list.map((f) => document.fonts.load(f)));

/** The front of the envelope, written out to whoever is here and stamped with today's date. */
export async function address(base, name) {
  const [blank] = await Promise.all([image(`${base}env-blank.webp`), fonts(`88px ${HAND}`, "500 26px Geist")]);
  const c = document.createElement("canvas");
  c.width = 1600;
  c.height = 800;
  const g = c.getContext("2d");
  g.drawImage(blank, 0, 0);

  g.fillStyle = PEN;
  const lines = name ? [`To ${name}`, "wherever you are"] : ["To whoever", "opened this tab"];
  lines.forEach((text, i) => {
    let size = 88;
    // The script in index.html fits long names the same way, so both envelopes match.
    const fit = () => { g.font = `${size}px ${HAND}`; g.wordSpacing = `${-0.14 * size}px`; return g.measureText(text).width <= 735; };
    while (!fit() && size > 30) size -= 3;
    g.fillText(text, 434, 482 + i * 118);
  });

  const now = new Date();
  g.translate(1243.4, 233.9);
  g.rotate((-6 * Math.PI) / 180);
  g.globalAlpha = 0.76;
  g.globalCompositeOperation = "multiply";
  g.fillStyle = "#1d3d3a";
  g.textAlign = "center";
  g.wordSpacing = "0px";
  g.font = "500 26px Geist";
  g.fillText(`${now.getDate()} ${["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][now.getMonth()]}`, 0, -4);
  g.fillText(String(now.getFullYear()), 0, 23);
  return c;
}

/** The visitor's own words on a sheet, as large as they will fit. */
export async function reply({ name, message }) {
  await fonts(`60px ${HAND}`);
  const W = 1000, H = 1414, pad = 110;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = PEN;
  const wrap = (size) => {
    g.font = `${size}px ${HAND}`;
    const out = [];
    for (const para of ["Dear Thomas,", ...message.trim().split(/\n+/)]) {
      let line = "";
      for (const word of para.split(/\s+/)) {
        let w = word;
        while (g.measureText(w).width > W - pad * 2 && w.length > 1) { // a very long link or word
          let n = w.length - 1;
          while (n > 1 && g.measureText(w.slice(0, n)).width > W - pad * 2) n--;
          if (line) out.push(line);
          out.push(w.slice(0, n));
          line = "";
          w = w.slice(n);
        }
        const next = line ? `${line} ${w}` : w;
        if (line && g.measureText(next).width > W - pad * 2) { out.push(line); line = w; } else line = next;
      }
      out.push(line);
    }
    return [...out, "", name.trim()];
  };
  let size = 74, lines = wrap(size);
  while (lines.length * size * 1.36 > H - pad * 2 && size > 20) lines = wrap((size -= 3));
  const room = Math.floor((H - pad * 2) / (size * 1.36));
  if (lines.length > room) lines = [...lines.slice(0, room - 1), "and so on"];
  lines.forEach((t, i) => g.fillText(t, pad, pad + size + i * size * 1.36, W - pad * 2));
  return c;
}
