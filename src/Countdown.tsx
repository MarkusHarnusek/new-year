import { useEffect, useState } from "react";
import { Cats } from "./Cats";
import { Count } from "./Counter";
import { Burst, Stars, rich } from "./motion";

/**
 * The moment the password page opens, with the UTC offset. Change it to a minute from now to test.
 * Midnight tonight: "2027-01-01T00:00:00+01:00"
 */
// export const UNLOCK = Date.parse("2027-01-01T00:00:00+01:00");
export const UNLOCK = Date.parse("2026-12-31T23:00:00+01:00");

/** The line above the countdown. **text** is bold. */
const TEXT = "Awwwhhh.. someone's gotta be patient ;)";
const BORED = "I'm boreedddd.. :("; // the button that opens the cat games
const PLAYING = "..fine, here are some cats to pass the time :3"; // replaces TEXT once they are open

const SECOND = 1000;
const BURST = 2100; // ms from zero to the password page: keep the midnight section of motion.css in step
const BURST_CALM = 900; // the same with reduced motion

/** Counts down to UNLOCK, then lets the star burst and calls `onOpen`. */
export function Countdown({ onOpen }: { onOpen: () => void }) {
  const [now, setNow] = useState(Date.now);
  const [playing, setPlaying] = useState(false);
  const left = Math.max(0, UNLOCK - now);
  const midnight = left === 0;

  useEffect(() => {
    if (midnight) return;
    // A hidden page waits, so the burst is never missed.
    const tick = () => {
      if (!document.hidden) setNow(Date.now());
    };
    const timer = setTimeout(tick, left % SECOND || SECOND);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [left, midnight]);

  useEffect(() => {
    if (!midnight) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(onOpen, calm ? BURST_CALM : BURST);
    return () => clearTimeout(timer);
  }, [midnight, onOpen]);

  // Rounded up, so zero appears exactly at midnight.
  const seconds = Math.ceil(left / SECOND);

  // At midnight the countdown moves back to the middle, so the burst starts from there.
  const state = midnight ? "midnight" : playing ? "playing" : "waiting";

  return (
    <main className="wait" data-state={state}>
      <div className="clock">
        <Stars>{midnight && <Burst />}</Stars>
        <p className="text">
          <span key={playing ? "playing" : "waiting"}>{rich(playing ? PLAYING : TEXT)}</span>
        </p>
        <Count
          digits={2}
          parts={[
            [Math.floor(seconds / 3600), "hour"],
            [Math.floor(seconds / 60) % 60, "minute"],
            [seconds % 60, "second"],
          ]}
        />
      </div>
      {playing ? (
        <Cats />
      ) : (
        <button type="button" className="bored" onClick={() => setPlaying(true)}>
          {BORED}
        </button>
      )}
    </main>
  );
}
