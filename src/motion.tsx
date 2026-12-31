import { useEffect, useState, type CSSProperties } from "react";

export const BIG_STAR = "M66 0Q72 60 132 66Q72 72 66 132Q60 72 0 66Q60 60 66 0Z";
const SPARKS = 12;

export const vars = (v: Record<string, string | number>) => v as CSSProperties;

/**
 * Marks every [data-reveal] element with data-in the first time it is on screen.
 * data-reveal="late" waits until the element is well clear of the bottom edge.
 */
export function useReveal() {
  useEffect(() => {
    const show = (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => {
      entries
        .filter((e) => e.isIntersecting)
        .forEach((e, i) => {
          const el = e.target as HTMLElement;
          // Things that arrive together follow each other; the wait is capped.
          el.style.setProperty("--wait", `${Math.min(i, 6) * 70}ms`);
          el.dataset.in = "";
          observer.unobserve(el);
        });
    };
    const soon = new IntersectionObserver(show, { rootMargin: "0px 0px -8% 0px" });
    const late = new IntersectionObserver(show, { rootMargin: "0px 0px -200px 0px", threshold: 0.5 });
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      (el.dataset.reveal === "late" ? late : soon).observe(el);
    });
    return () => {
      soon.disconnect();
      late.disconnect();
    };
  }, []);
}

/** The gold star. Tap it for another round of sparks. */
export function Star({ reveal = false }: { reveal?: boolean }) {
  const [round, setRound] = useState(0);
  return (
    <button
      type="button"
      className="star"
      aria-label="Light the star"
      data-reveal={reveal ? "late" : undefined}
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
      <span key={`sparks-${round}`} className="sparks" aria-hidden="true">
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
    </button>
  );
}

// left %, top %, size px, duration s, delay s
// Kept to the side margins so a star never sits on a word.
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

export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      {SKY.map(([x, y, size, time, delay], i) => (
        <svg
          key={i}
          viewBox="0 0 132 132"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: size,
            animationDuration: `${time}s`,
            animationDelay: `${delay}s`,
          }}
        >
          <path d={BIG_STAR} />
        </svg>
      ))}
    </div>
  );
}

/** A paragraph that lights up word by word. */
export function Words({ children }: { children: string }) {
  return (
    <p className="words" data-reveal="">
      {children.split(" ").map((word, i) => (
        <span key={i} style={vars({ "--i": i })}>
          {i ? ` ${word}` : word}
        </span>
      ))}
    </p>
  );
}
