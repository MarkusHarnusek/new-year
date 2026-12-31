import { useEffect, useState, type MouseEvent } from "react";
import { Sky, Star, Words, useReveal, vars } from "./motion";
import "./App.css";
import "./motion.css";

const colours = [
  { id: "wine", name: "Wine", hex: "#741a35", use: "Background, top glow", dark: true },
  { id: "burgundy", name: "Burgundy", hex: "#4a0d2a", use: "Background, middle", dark: true },
  { id: "plum", name: "Plum", hex: "#2a0f3a", use: "Background, edges; text on light colours", dark: true },
  { id: "rose", name: "Rose", hex: "#dd7f92", use: "Small ornaments, never text", dark: false },
  { id: "blush", name: "Blush", hex: "#eebfc4", use: "Quiet text and notes", dark: false },
  { id: "gold", name: "Candle gold", hex: "#f0d29a", use: "Titles, lines and stars", dark: false },
  { id: "cream", name: "Cream", hex: "#fff3ea", use: "Reading text", dark: false },
];

const sizes = [
  { name: "Display", px: 64, weight: "bold", type: "display", sample: "Midnight", gold: true },
  { name: "Title", px: 40, weight: "bold", type: "title", sample: "The year we had", gold: true },
  {
    name: "Heading",
    px: 28,
    weight: "bold",
    type: "heading",
    sample: "What I want to remember",
    gold: false,
  },
  {
    name: "Body",
    px: 22,
    weight: "semibold",
    type: "body",
    sample: "For every ordinary evening that turned out to be the best part of the week.",
    gold: false,
  },
  {
    name: "Small",
    px: 18,
    weight: "semibold",
    type: "small",
    sample: "31 December, just before twelve",
    gold: false,
  },
];

export default function App() {
  const [copied, setCopied] = useState<{ id: string; ok: boolean } | null>(null);
  const [ripple, setRipple] = useState<{ id: string; x: number; y: number; n: number } | null>(null);
  useReveal();

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy(e: MouseEvent<HTMLButtonElement>, id: string, hex: string) {
    const box = e.currentTarget.getBoundingClientRect();
    // A keyboard press has no position, so it ripples from the middle.
    const x = e.detail ? e.clientX - box.left : box.width / 2;
    const y = e.detail ? e.clientY - box.top : box.height / 2;
    setRipple((r) => ({ id, x, y, n: (r?.n ?? 0) + 1 }));
    try {
      await navigator.clipboard.writeText(hex);
      setCopied({ id, ok: true });
    } catch {
      setCopied({ id, ok: false });
    }
  }

  return (
    <main>
      <Sky />
      <header className="greeting">
        <div className="stars">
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
        <h1>
          Happy
          <br />
          New Year
        </h1>
        <p>With love, for the year behind us and the one we are about to begin.</p>
        <ul className="swatches">
          {colours.map((c, i) => (
            <li key={c.id} style={vars({ "--from-centre": Math.abs(i - 3) })}>
              <a href={`#${c.id}`} aria-label={`Go to ${c.name}`}>
                <span style={{ background: c.hex }} />
              </a>
            </li>
          ))}
        </ul>
      </header>

      <section>
        <h2 data-reveal="">Colours</h2>
        <p className="hint" data-reveal="">
          Tap a colour to copy its code.
        </p>
        <ul className="colours">
          {colours.map((c) => (
            <li key={c.id} id={c.id} data-reveal="">
              <button
                type="button"
                className={c.dark ? undefined : "on-light"}
                onClick={(e) => copy(e, c.id, c.hex)}
                style={{ background: c.hex, color: c.dark ? "var(--cream)" : "var(--plum)" }}
              >
                <strong>{c.name}</strong>
                <span className="code" aria-live="polite">
                  {copied?.id === c.id ? (
                    <span key="result" className="swap">
                      {copied.ok ? "Copied" : "Couldn’t copy"}
                    </span>
                  ) : (
                    <span key="hex">{c.hex}</span>
                  )}
                </span>
                <span className="use">{c.use}</span>
                {ripple?.id === c.id && (
                  <span key={ripple.n} className="ripple" style={{ left: ripple.x, top: ripple.y }} />
                )}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 data-reveal="">Cormorant Garamond</h2>
        <p className="hint" data-reveal="">
          Five fixed sizes, two weights.
        </p>
        <ul className="sizes">
          {sizes.map((s) => (
            <li key={s.name} data-reveal="">
              <p
                className="sample"
                style={{
                  font: `var(--type-${s.type})`,
                  color: s.gold ? "var(--gold)" : undefined,
                  ...vars({ "--start": s.px === 18 ? 1 : 18 / s.px }),
                }}
              >
                {s.sample}
              </p>
              <p className="spec">
                {s.name}, {s.px} px {s.weight}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="letter">
        <h2 data-reveal="">All together</h2>
        <p className="note" data-reveal="">
          Sample text, ready for your own words.
        </p>
        <h3 data-reveal="">My love,</h3>
        <Words>Another year is almost over, and the part I would keep is the time I spent next to you.</Words>
        <Words>
          Thank you for the long talks, the quiet mornings, and every time you made me laugh when I needed it.
        </Words>
        <Words>Whatever the next one brings, I want to meet it with you.</Words>
        <Star reveal />
        <p className="close" data-reveal="">
          Happy New Year.
          <br />I love you.
        </p>
      </section>
    </main>
  );
}
