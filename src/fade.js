/** Changes the page inside a view transition where there are any. Being interrupted by the next one is not an error. */
export function fade(change) {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { change(); return null; }
  const t = document.startViewTransition(change);
  t.ready.catch(() => {});
  t.finished.catch(() => {});
  return t;
}
