import { useEffect } from "react";

const clamp = (v) => Math.min(1, Math.max(0, v));

/** Tells each `.scene` how far it has come into view (`--o`) and where the pointer is (`--px`, `--py`). */
export function useArrivals(root) {
  useEffect(() => {
    const scenes = [...root.current.querySelectorAll(".scene")], near = new Set(), last = new Map();
    let raf = 0, x = 0, y = 0, tx = 0, ty = 0;
    const calm = () => document.documentElement.dataset.mode === "plain";
    const paint = () => {
      raf = 0;
      const vh = window.innerHeight;
      x += (tx - x) * 0.09; y += (ty - y) * 0.09;
      const drifting = Math.abs(tx - x) + Math.abs(ty - y) > 0.004;
      for (const el of near) {
        const r = el.getBoundingClientRect(), from = vh * 0.94, to = Math.min(vh * 0.56 - r.height / 2, vh * 0.42);
        const t = calm() ? 1 : clamp((from - r.top) / (from - to)), o = t * t * (3 - 2 * t);
        if (last.get(el) !== o) { last.set(el, o); el.style.setProperty("--o", o.toFixed(4)); el.classList.toggle("is-in", o > 0.985); }
        el.arrival = { o, x, y };
        if (!calm()) { el.style.setProperty("--px", x.toFixed(3)); el.style.setProperty("--py", y.toFixed(3)); }
      }
      if (drifting && near.size) ask();
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const io = new IntersectionObserver((list) => {
      for (const e of list) { if (e.isIntersecting) near.add(e.target); else near.delete(e.target); e.target.classList.toggle("is-near", e.isIntersecting); }
      ask();
    }, { rootMargin: "25% 0px" });
    scenes.forEach((s) => io.observe(s));
    const move = (e) => { if (e.pointerType !== "mouse" || !near.size) return; tx = (e.clientX / window.innerWidth) * 2 - 1; ty = (e.clientY / window.innerHeight) * 2 - 1; ask(); };
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); window.removeEventListener("pointermove", move); };
  }, [root]);
}
