import { useEffect } from "react";

/** Keeps Tab inside a page that lies on top of the letter. */
export function useTrap(el, title) {
  useEffect(() => {
    const trap = (e) => {
      if (e.key !== "Tab") return;
      const all = [...el.current.querySelectorAll("a[href], button, input, video")].filter((n) => n.offsetParent && !n.closest("[inert]"));
      const [first, last] = [all[0], all[all.length - 1]];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === title.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    const node = el.current;
    node.addEventListener("keydown", trap);
    return () => node.removeEventListener("keydown", trap);
  }, [el, title]);
}
