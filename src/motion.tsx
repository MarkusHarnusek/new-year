import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react";

export const BIG_STAR = "M66 0Q72 60 132 66Q72 72 66 132Q60 72 0 66Q60 60 66 0Z";
export const HEART =
  "M66 112C40 91 18 71 18 46C18 30 30 20 43 20C53 20 61 26 66 35C71 26 79 20 89 20C102 20 114 30 114 46C114 71 92 91 66 112Z";
const SPARKS = 12;

export const vars = (v: Record<string, string | number>) => v as CSSProperties;

// The pace of the letter, in ms. Each is the wait before the next thing may appear.
const AFTER_WORD = 70;
const AFTER_PARAGRAPH = 700; // the last word finishes its fade first
const AFTER_BLOCK = 250;
const AFTER_HEART = 2600;
const HINT_HEIGHT = 110; // px kept clear at the foot of the screen for the scroll hint
const READING_LINE = 0.8; // how far down the screen a line must rise before it lights up

/**
 * Lights up the letter in reading order, one word or block at a time, at a fixed pace.
 * Each one waits until scrolling brings it above the reading line. Anything already
 * scrolled off the top is filled in at once, so typing resumes at the first visible line.
 * Returns true while it waits for scrolling and the foot of the screen is empty.
 */
export function useReveal() {
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    const units = [...document.querySelectorAll<HTMLElement>("[data-reveal], .words span")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let index = 0;
    let timer = 0; // set while something is appearing

    const pause = (el: HTMLElement) => {
      if (calm.matches) return 0;
      if (el.matches(".heart")) return AFTER_HEART;
      const paragraph = el.closest(".words");
      if (!paragraph) return AFTER_BLOCK;
      return units[index]?.closest(".words") === paragraph ? AFTER_WORD : AFTER_PARAGRAPH;
    };

    const step = () => {
      timer = 0;
      const page = document.documentElement;
      const left = page.scrollHeight - innerHeight - scrollY;
      // The line sinks to the bottom edge at the end of the page, so everything is reached.
      const line = Math.max(innerHeight * READING_LINE, innerHeight - Math.max(left, 0));
      while (index < units.length) {
        const el = units[index];
        const { bottom } = el.getBoundingClientRect();
        if (bottom > line) {
          // The next scroll tries again. After scrolling back up, lit text fills the foot.
          const lit = units[index - 1]?.getBoundingClientRect().bottom ?? 0;
          setWaiting(lit < innerHeight - HINT_HEIGHT);
          return;
        }
        setWaiting(false);
        el.dataset.in = "";
        index++;
        const wait = bottom <= 0 ? 0 : pause(el);
        if (wait) {
          timer = window.setTimeout(step, wait);
          return;
        }
      }
    };

    const wake = () => {
      if (!timer) step();
    };
    wake();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      clearTimeout(timer);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, []);

  return waiting;
}

/** A small heart at the foot of the screen that says the letter goes on. */
export function ScrollHint({ show }: { show: boolean }) {
  return (
    <div className="hint" data-show={show || undefined} aria-hidden="true">
      <span>There's more, my love</span>
      <svg viewBox="0 0 132 132">
        <path d={HEART} />
      </svg>
    </div>
  );
}

/** Sparks thrown out by the gold star. */
function Sparks() {
  return (
    <span className="sparks" aria-hidden="true">
      {Array.from({ length: SPARKS }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 132 132"
          style={vars({
            "--angle": `${(360 / SPARKS) * i + 15}deg`,
            "--reach": i % 2 ? "5rem" : "6.75rem",
          })}
        >
          <path d={BIG_STAR} />
        </svg>
      ))}
    </span>
  );
}

/** The gold star on the opening page. Tap it for another round of sparks. */
export function Star() {
  const [round, setRound] = useState(0);
  return (
    <button
      type="button"
      className="ornament star"
      aria-label="Light the star"
      onClick={() => setRound((n) => n + 1)}
    >
      <svg
        key={`star-${round}`}
        className={round ? "body turn" : "body"}
        viewBox="0 0 132 132"
        aria-hidden="true"
      >
        <path d={BIG_STAR} />
      </svg>
      <Sparks key={`sparks-${round}`} />
    </button>
  );
}

/** The gold star with three small ones around it. */
export function Stars({ children }: { children?: ReactNode }) {
  return (
    <div className="stars">
      {children}
      <Star />
      <svg viewBox="0 0 272 160" aria-hidden="true">
        <path className="rose" d="M34 22Q36 40 54 42Q36 44 34 62Q32 44 14 42Q32 40 34 22Z" />
        <path
          className="rose"
          d="M240 92Q242 110 260 112Q242 114 240 132Q238 114 220 112Q238 110 240 92Z"
        />
        <path d="M226 14Q227 25 238 26Q227 27 226 38Q225 27 214 26Q225 25 226 14Z" />
      </svg>
    </div>
  );
}

const BURST_SPARKS = 48;

/** Midnight: light and sparks from the gold star, across the whole screen. */
export function Burst() {
  return (
    <div className="burst" aria-hidden="true">
      <span className="flash" />
      <span className="sparks">
        {Array.from({ length: BURST_SPARKS }, (_, i) => (
          <svg
            key={i}
            viewBox="0 0 132 132"
            style={vars({
              // Golden-angle steps with growing reach fill the screen evenly.
              "--angle": `${i * 137.5}deg`,
              "--reach": `${12 + 63 * Math.sqrt(i / BURST_SPARKS)}vmax`,
              "--size": `${0.75 + (i % 4) * 0.375}rem`,
            })}
          >
            <path d={BIG_STAR} />
          </svg>
        ))}
      </span>
    </div>
  );
}

// Small hearts that float up from the large one: sideways rem, up rem, delay s
const FLOATING = [
  [-1.5, 5.5, 0],
  [2.5, 6, 0.35],
  [-4, 4.5, 0.7],
  [0.5, 6.5, 1.05],
  [4.5, 4, 1.4],
  [-2.75, 6, 1.75],
  [1.75, 5, 2.1],
];

/** The outline heart in the letter. It draws itself on arrival and again on every tap. */
export function Heart() {
  const [round, setRound] = useState(0);
  return (
    <button
      type="button"
      className="ornament heart"
      aria-label="Draw the heart"
      data-reveal=""
      onClick={() => setRound((n) => n + 1)}
    >
      <svg key={`heart-${round}`} className="body" viewBox="0 0 132 132" aria-hidden="true">
        {/* A faint outline stays while the heart is drawn again. */}
        {round > 0 && <path className="trace" d={HEART} />}
        <path className="line" d={HEART} pathLength={1} />
      </svg>
      <span key={`floating-${round}`} className="sparks" aria-hidden="true">
        {FLOATING.map(([x, y, delay], i) => (
          <svg
            key={i}
            viewBox="0 0 132 132"
            style={vars({ "--x": `${x}rem`, "--y": `${-y}rem`, "--delay": `${delay}s` })}
          >
            <path d={HEART} />
          </svg>
        ))}
      </span>
    </button>
  );
}

// left %, top %, size px, duration s, delay s
// Kept to the side margins so an ornament never sits on a word.
const SKY = [
  [2, 9, 9, 5.2, 0.4],
  [96, 5, 7, 6.4, 2.1],
  [97, 27, 9, 7.1, 1.2],
  [1, 34, 7, 5.8, 3.3],
  [3, 61, 8, 6.9, 0.9],
  [96, 52, 7, 5.5, 2.8],
  [97, 76, 9, 7.6, 0.2],
  [2, 84, 9, 6.1, 1.8],
];

/** Faint stars behind the opening page, outline hearts behind the letter. */
export function Sky({ hearts = false }: { hearts?: boolean }) {
  return (
    <div key={hearts ? "hearts" : "stars"} className={hearts ? "sky hearts" : "sky"} aria-hidden="true">
      {SKY.map(([x, y, size, time, delay], i) => (
        <svg
          key={i}
          viewBox="0 0 132 132"
          style={{
            // Outlines need more room than solid stars to stay legible.
            left: hearts ? `min(${x}%, 100% - ${size * 1.4 + 4}px)` : `${x}%`,
            top: `${y}%`,
            width: hearts ? size * 1.4 : size,
            animationDuration: `${time}s`,
            animationDelay: `${delay}s`,
          }}
        >
          <path d={hearts ? HEART : BIG_STAR} />
        </svg>
      ))}
    </div>
  );
}

/** Turns **bold** into <strong>. Each plain or bold piece goes through `wrap`. */
export function rich(text: string, wrap: (piece: string) => ReactNode = (piece) => piece) {
  // Splitting on a captured group puts the bold pieces at the odd positions.
  return text
    .split(/\*\*([\s\S]+?)\*\*/)
    .map((piece, i) =>
      i % 2 ? <strong key={i}>{wrap(piece)}</strong> : <Fragment key={i}>{wrap(piece)}</Fragment>,
    );
}

const words = (piece: string) =>
  piece.split(/(\s+)/).map((part, i) => (part.trim() ? <span key={i}>{part}</span> : part));

/** A paragraph that lights up word by word. */
export function Words({ children }: { children: string }) {
  return <p className="words">{rich(children, words)}</p>;
}
