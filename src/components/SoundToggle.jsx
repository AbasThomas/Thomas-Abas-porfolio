import { useSyncExternalStore } from "react";
import { sound } from "../sound";

export default function SoundToggle({ off = "Sound", on: yes = "Sound" }) {
  const on = useSyncExternalStore(sound.subscribe, () => sound.on);
  return (
    <button type="button" className="sound" aria-pressed={on} onClick={() => sound.toggle()}>
      <svg viewBox="0 0 22 16" aria-hidden="true">{[3, 8, 13, 18].map((x) => <path key={x} d={`M${x} 3V13`} />)}</svg>{on ? yes : off}
    </button>
  );
}
