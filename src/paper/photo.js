/**
 * Takes a picture of what is written on a sheet, so the words can be printed on
 * the folding paper instead of waiting for it to lie flat. The browser does the
 * drawing: the section is copied into an SVG with its styles, fonts and pictures
 * packed inside, and that SVG is painted onto a canvas.
 */
const packed = new Map();
const pack = (url) => {
  if (!packed.has(url)) {
    packed.set(url, fetch(url).then((r) => r.blob()).then((b) => new Promise((ok, no) => {
      const f = new FileReader();
      f.onload = () => ok(f.result);
      f.onerror = no;
      f.readAsDataURL(b);
    })));
  }
  return packed.get(url);
};

/** Every style rule that applies right now, with the fonts carried along. */
async function styles() {
  const out = [];
  const walk = async (rules, base) => {
    for (const r of rules) {
      if (r instanceof CSSFontFaceRule) {
        const src = r.style.getPropertyValue("src").match(/url\(["']?([^"')]+)/)?.[1];
        if (src) out.push(r.cssText.replace(/src:[^;]+;/, `src: url(${await pack(new URL(src, base).href)}) format("woff2");`).replace(/font-display:[^;]+;/, ""));
      } else if (r instanceof CSSMediaRule) {
        if (window.matchMedia(r.media.mediaText).matches) await walk(r.cssRules, base);
      } else if (r instanceof CSSStyleRule) out.push(r.cssText);
    }
  };
  for (const s of document.styleSheets) {
    let rules;
    try { rules = s.cssRules; } catch { continue; } // someone else's stylesheet
    await walk(rules, s.href || document.baseURI);
  }
  return out.join("\n");
}

const picture = async (src) => {
  const i = new Image();
  i.src = src;
  await i.decode();
  return i;
};

/** Returns the top and the bottom page of a sheet as canvases, `width` pixels wide. */
export async function photograph(section, width) {
  const box = section.getBoundingClientRect(), look = getComputedStyle(section);
  const W = box.width, H = box.height, page = W * Math.SQRT2;
  const css = await styles();

  const copy = section.cloneNode(true);
  copy.style.cssText = `position:absolute;left:0;top:0;margin:0;width:${W}px;height:${H}px;min-height:0;padding:${look.padding};--sheet:${W}px`;
  copy.classList.add("is-landed");
  for (const img of copy.querySelectorAll("img")) {
    img.removeAttribute("loading");
    img.src = await pack(img.src);
  }
  // The pen marks draw themselves with an animation. In a picture they are simply there.
  for (const p of copy.querySelectorAll(".rough-annotation path")) p.style.cssText = "";

  const vw = Math.max(window.innerWidth, Math.ceil(W));
  const still = "*,*::before,*::after{animation:none!important;transition:none!important}.sheet::before{display:none!important}body{overflow:visible!important}";
  const develop = () => picture(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${Math.ceil(H)}"><style><![CDATA[${css}\n${still}]]></style>` +
    `<foreignObject x="0" y="0" width="${vw}" height="${Math.ceil(H)}"><body xmlns="http://www.w3.org/1999/xhtml">${new XMLSerializer().serializeToString(copy)}</body></foreignObject></svg>`,
  )}`);

  const k = width / W;
  const shoot = (img, from) => {
    const c = document.createElement("canvas");
    c.width = Math.round(width);
    c.height = Math.round(width * Math.SQRT2);
    const g = c.getContext("2d");
    g.scale(k, k);
    g.drawImage(img, 0, -from, vw, Math.ceil(H));
    return c;
  };
  const top = shoot(await develop(), 0);
  const probe = document.createElement("canvas");
  probe.width = probe.height = 64;
  const g = probe.getContext("2d", { willReadFrequently: true });
  g.drawImage(top, 0, 0, 64, 64);
  if (!g.getImageData(0, 0, 64, 64).data.some((v, i) => i % 4 === 3 && v > 20)) throw new Error("The page came out blank");
  // The bottom is what you see when the page is picked up again. By then it has been signed.
  const unsigned = copy.querySelectorAll(".signature:not(.is-written) [mask]");
  unsigned.forEach((g) => g.removeAttribute("mask"));
  return [top, H - page > 2 || unsigned.length ? shoot(await develop(), H - page) : top];
}
