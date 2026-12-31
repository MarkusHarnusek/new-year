import { useEffect, useState } from "react";
import { Count } from "./Counter";
import { Burst, Stars, rich } from "./motion";

/**
 * The moment the password page opens, with the UTC offset. Change it to a minute from now to test.
 * Midnight tonight: "2027-01-01T00:00:00+01:00"
 */
// export const UNLOCK = Date.parse("2027-01-01T00:00:00+01:00");
export const UNLOCK = Date.parse("2026-12-31T22:10:00+01:00");

/** The line above the countdown. **text** is bold. */
const TEXT = "Awwwhhh.. someone's gotta be patient ;)";

const SECOND = 1000;
const BURST = 2100; // ms from zero to the password page: keep the midnight section of motion.css in step
const BURST_CALM = 900; // the same with reduced motion

/** Counts down to UNLOCK, then lets the star burst and calls `onOpen`. */
export function Countdown({ onOpen }: { onOpen: () => void }) {
  const [now, setNow] = useState(Date.now);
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

  return (
    <main className="wait" data-state={midnight ? "midnight" : "waiting"}>
      <Stars>{midnight && <Burst />}</Stars>
      <p className="text">{rich(TEXT)}</p>
      <Count
        digits={2}
        parts={[
          [Math.floor(seconds / 3600), "hour"],
          [Math.floor(seconds / 60) % 60, "minute"],
          [seconds % 60, "second"],
        ]}
      />
    </main>
  );
}
