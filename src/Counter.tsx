import { useEffect, useState } from "react";
import { rich } from "./motion";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Numbers in equal columns, each above its unit and padded with zeros to `digits`. */
export function Count({ parts, digits = 1 }: { parts: [number, string][]; digits?: number }) {
  return (
    <div className="count" role="timer">
      {parts.map(([value, unit]) => (
        <div key={unit}>
          <span className="value">{String(value).padStart(digits, "0")}</span>{" "}
          {value === 1 ? unit : `${unit}s`}
        </div>
      ))}
    </div>
  );
}

/** Counts the time since a moment (in epoch milliseconds), with an optional line above and below. */
export function Counter({ since, above, below }: { since: number; above?: string; below?: string }) {
  const [now, setNow] = useState(Date.now);
  const elapsed = Math.max(0, now - since);

  useEffect(() => {
    // Aim for the next full second each time, so the count never drifts or skips.
    const timer = setTimeout(() => setNow(Date.now()), SECOND - (elapsed % SECOND));
    return () => clearTimeout(timer);
  }, [now, elapsed]);

  const parts: [number, string][] = [
    [Math.floor(elapsed / DAY), "day"],
    [Math.floor((elapsed % DAY) / HOUR), "hour"],
    [Math.floor((elapsed % HOUR) / MINUTE), "minute"],
    [Math.floor((elapsed % MINUTE) / SECOND), "second"],
  ];

  return (
    <div className="counter" data-reveal="">
      {above && <p>{rich(above)}</p>}
      <Count parts={parts} />
      {below && <p>{rich(below)}</p>}
    </div>
  );
}
