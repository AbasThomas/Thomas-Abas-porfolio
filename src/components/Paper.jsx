import { useEffect, useRef } from "react";
import { Stage } from "../paper/stage";

/** Fixed canvas behind the page. All the drawing lives in ../paper. */
export default function Paper({ stageRef, refs, onLand, onReady }) {
  const canvas = useRef(null);
  useEffect(() => {
    const stage = new Stage({
      canvas: canvas.current,
      base: `${import.meta.env.BASE_URL}paper/`,
      sheets: refs.sheets.current,
      captions: [...document.querySelectorAll("[data-caption]")],
      hero: refs.hero.current,
      rest: refs.rest.current,
      sky: refs.sky.current,
      onLand,
      onReady,
    });
    stageRef.current = stage;
    return () => stage.destroy();
    // The stage reads live layout every frame, so it never needs rebuilding.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <canvas ref={canvas} className="paper-canvas" aria-hidden="true" />;
}
