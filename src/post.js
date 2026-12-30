/**
 * The envelope in index.html is on screen before any of this code has arrived. While the
 * rest loads it is addressed and stamped. This hands it over to the one that can be opened.
 */
const el = document.getElementById("post");
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

export const post = {
  /** True if the visitor is looking at the drawn envelope right now. */
  get showing() { return !!el?.isConnected && !el.hidden; },

  /** Lets the pen finish, unless the visitor is already scrolling. Then the envelope holds still. */
  async finish() {
    if (!this.showing) return;
    const hurry = new Promise((ok) => ["wheel", "touchmove", "keydown"].forEach((t) => window.addEventListener(t, ok, { once: true, passive: true })));
    await Promise.race([window.posted, hurry, wait(2600)]);
    const env = el.firstElementChild, now = getComputedStyle(env).transform;
    env.style.animation = "none";
    await env.animate([{ transform: now }, { transform: "none" }], { duration: 160, easing: "ease-out" }).finished.catch(() => {});
  },

  /** `under` means the other envelope has just been drawn on top, so this one can simply go. */
  leave(under) {
    if (!el?.isConnected) return;
    if (!under) el.style.opacity = 0;
    setTimeout(() => el.remove(), under ? 420 : 500);
  },
};
