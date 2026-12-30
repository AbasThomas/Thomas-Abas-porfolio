/**
 * Gives the mouse wheel some weight. The page eases towards where you asked it
 * to go instead of jumping there in steps. Touch, keyboard, the scrollbar and
 * anything that moves the page itself stay with the browser and take over at once.
 */
const RATE = 7.5; // higher arrives sooner

export function glide() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let el = null, target = 0, at = 0, raf = 0, last = 0;
  const page = () => document.scrollingElement;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  const step = (now) => {
    raf = 0;
    if (!el.isConnected || Math.abs(el.scrollTop - at) > 2) return; // something else moved the page
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    at += (target - at) * (1 - Math.exp(-dt * RATE));
    if (Math.abs(target - at) < 0.5) at = target;
    el.scrollTo({ top: at, behavior: "instant" });
    if (at !== target) raf = requestAnimationFrame(step);
  };

  const wheel = (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (getComputedStyle(document.documentElement).overflowY === "hidden") return; // the menu is open
    const box = document.querySelector(".detail") ?? page();
    // Leave a box that scrolls by itself, such as the message field, alone.
    for (let n = e.target; n instanceof Element && n !== box; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return stop();
    }
    e.preventDefault();
    const by = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? window.innerHeight * 0.9 : 1);
    if (!raf || el !== box || Math.abs(box.scrollTop - at) > 2) { stop(); el = box; at = target = box.scrollTop; }
    // Turning round answers at once.
    if (Math.sign(by) !== Math.sign(target - at)) target = at;
    target = Math.max(0, Math.min(box.scrollHeight - box.clientHeight, target + by));
    if (!raf) { last = performance.now() - 16; raf = requestAnimationFrame(step); }
  };

  window.addEventListener("wheel", wheel, { passive: false });
  for (const t of ["keydown", "pointerdown", "touchstart"]) window.addEventListener(t, stop, { passive: true });
  return () => {
    stop();
    window.removeEventListener("wheel", wheel);
    for (const t of ["keydown", "pointerdown", "touchstart"]) window.removeEventListener(t, stop);
  };
}
