import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * A folded page tucked into a project. It swings down and opens out the first
 * time you reach it. Folding is only the entrance: the words are always there.
 */
export default function Insert({ name, children }) {
  const box = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current, leaf = el.querySelector(".leaf"), shade = el.querySelector(".leaf-shade");
    const s = { a: 0 };
    const draw = () => {
      leaf.style.transform = `rotateX(${(s.a - 1) * 88}deg)`;
      shade.style.opacity = (1 - s.a) * 0.45;
    };
    draw();
    let tween;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      tween = gsap.to(s, { a: 1, duration: 1.15, ease: "power3.out", onUpdate: draw, onComplete: () => { leaf.style.transform = ""; } });
    }, { root: el.closest(".detail"), rootMargin: "0px 0px -18% 0px" });
    io.observe(el);
    return () => { io.disconnect(); tween?.kill(); leaf.style.transform = ""; shade.style.opacity = 0; };
  }, []);
  return (
    <section className="insert" ref={box} aria-label={`The hard part of ${name}`}>
      <div className="leaf"><div className="leaf-in">{children}</div><span className="leaf-shade" /></div>
    </section>
  );
}
