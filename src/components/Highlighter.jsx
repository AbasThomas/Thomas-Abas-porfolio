import { useEffect, useRef, useState } from "react";
import { annotate } from "rough-notation";
import { useLanded } from "../landed";

/**
 * Hand-drawn pen marks around words.
 * Adapted from the Highlighter component in Magic UI (https://magicui.design),
 * MIT License, Copyright (c) Magic UI. Changed to wait for the paper to land,
 * to use IntersectionObserver instead of Motion, and to respect reduced motion.
 */
export default function Highlighter({ children, action = "underline", color = "var(--red)", strokeWidth = 1.6, animationDuration = 900, iterations = 2, padding = 2, multiline = true, delay = 0 }) {
  const el = useRef(null);
  const landed = useLanded();
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!landed || seen) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: "-12% 0px" });
    io.observe(el.current);
    return () => io.disconnect();
  }, [landed, seen]);

  useEffect(() => {
    if (!seen || !landed) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let mark, ro;
    const id = setTimeout(() => {
      const make = (animate) => {
        mark?.remove();
        mark = annotate(el.current, { type: action, color: getComputedStyle(el.current).getPropertyValue(color.slice(4, -1)) || color, strokeWidth, animationDuration, iterations, padding, multiline, animate });
        mark.show();
      };
      make(!calm);
      let w = window.innerWidth;
      ro = new ResizeObserver(() => { if (window.innerWidth !== w) { w = window.innerWidth; make(false); } });
      ro.observe(document.body);
    }, delay);
    return () => { clearTimeout(id); mark?.remove(); ro?.disconnect(); };
  }, [seen, landed, action, color, strokeWidth, animationDuration, iterations, padding, multiline, delay]);

  return <span ref={el} className="mark-me">{children}</span>;
}
