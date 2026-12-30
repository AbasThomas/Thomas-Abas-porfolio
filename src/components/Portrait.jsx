import { useEffect, useRef, useState } from "react";
import { useLanded } from "../landed";

/** The portrait from the stamp, out of its frame. He blinks, and he tips his hat. */
export default function Portrait() {
  const landed = useLanded();
  const [tip, setTip] = useState(false);
  const greeted = useRef(false);
  const box = useRef(null);

  const greet = () => { setTip(false); requestAnimationFrame(() => requestAnimationFrame(() => setTip(true))); };
  useEffect(() => {
    if (!landed || greeted.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      greeted.current = true;
      setTimeout(greet, 700);
    }, { threshold: 0.6 });
    io.observe(box.current);
    return () => io.disconnect();
  }, [landed]);

  return (
    <figure className="portrait" ref={box}>
      <button type="button" className={tip ? "is-tipping" : ""} onClick={greet} onPointerEnter={(e) => e.pointerType === "mouse" && greet()} onAnimationEnd={(e) => e.animationName === "tip" && setTip(false)} aria-label="Illustrated portrait of Thomas in a green hat and glasses. Press to say hello.">
        <span className="portrait-stamp" />
        <span className="portrait-cut">
          <img className="p-hat" src="/assets/thomas/brim.webp" width="760" height="760" loading="lazy" alt="" />
          <img src="/assets/thomas/head.webp" width="760" height="760" loading="lazy" alt="" />
          <svg viewBox="0 0 1080 1080" aria-hidden="true">
            <g className="lids">
              <path d="M521 452C545 443 585 443 603 451L613 478C590 484 556 483 541 471Z" fill="#c29981" /><path d="M521 453C540 480 575 486 612 477" className="lash" />
              <path d="M687 483C696 462 712 457 727 458C742 460 753 464 759 468L737 491C720 494 700 491 687 483Z" fill="#c29981" /><path d="M687 482C705 494 735 494 759 469" className="lash" />
            </g>
          </svg>
          <img className="p-hat" src="/assets/thomas/hat.webp" width="760" height="760" loading="lazy" alt="" />
        </span>
      </button>
      <svg className="clip" viewBox="0 0 30 76" aria-hidden="true"><path d="M9 26V60A6.500 6.500 0 0 0 22 60V14A9.500 9.500 0 0 0 3 14V58" /></svg>
      <figcaption className="hand">that&rsquo;s me, more or less</figcaption>
    </figure>
  );
}
