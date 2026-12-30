import { useEffect, useRef, useState } from "react";

/**
 * A film on a paper screen. Nothing downloads until someone presses play.
 * `from` starts it by itself at that second, after `wait` milliseconds. `onRoll` says when it is and isn't running.
 */
export default function FilmPlayer({ film, from = null, wait = 0, onRoll }) {
  const video = useRef(null);
  const [on, setOn] = useState(false);
  const play = () => { setOn(true); video.current.play().catch(() => {}); video.current.focus(); };
  // If the browser won't let a film start by itself, the play button is still there.
  useEffect(() => {
    if (from === null) return;
    const v = video.current;
    const seek = () => { if (from) v.currentTime = Math.min(from, v.duration - 1); };
    v.addEventListener("loadedmetadata", seek, { once: true });
    v.preload = "metadata";
    v.load();
    const t = setTimeout(() => v.play().catch(() => {}), wait);
    return () => { clearTimeout(t); v.removeEventListener("loadedmetadata", seek); };
  }, [from, wait]);
  const poster = <img src={film.poster} alt="" width={film.tall ? 900 : 1600} height={film.tall ? 1600 : 900} loading="lazy" decoding="async" />;
  return (
    <div className={`screen ${on ? "is-on" : ""} ${film.tall ? "is-tall" : ""}`}>
      {film.tall && <img className="screen-blur" src={film.poster} alt="" loading="lazy" />}
      {film.src ? (
        <>
          <video ref={video} src={film.src} poster={on ? film.poster : undefined} preload="none" controls={on} playsInline onPlay={() => { setOn(true); onRoll?.(true); }} onPause={() => onRoll?.(false)} onEnded={() => { setOn(false); onRoll?.(false); }} aria-label={`${film.title}, ${film.kind.toLowerCase()}`}>
            {film.captions && <track kind="captions" src={film.captions} srcLang="en" label="English" />}
          </video>
          {!on && (
            <button type="button" className="play" onClick={play}>
              {poster}
              <span className="play-mark"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M14 10L31 20L14 30Z" /></svg>Play</span>
              <span className="sr-only"> {film.title}</span>
            </button>
          )}
        </>
      ) : (
        <a className="play" href={film.href} target="_blank" rel="noreferrer">{poster}<span className="play-mark">Watch</span><span className="sr-only"> {film.title}</span></a>
      )}
    </div>
  );
}
