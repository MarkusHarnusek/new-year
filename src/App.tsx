import { useEffect, useState } from "react";
import "./App.css";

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
  { name: "Heading", px: 28, weight: "bold", type: "heading", sample: "What I want to remember", gold: false },
  { name: "Body", px: 22, weight: "semibold", type: "body", sample: "For every ordinary evening that turned out to be the best part of the week.", gold: false },
  { name: "Small", px: 18, weight: "semibold", type: "small", sample: "31 December, just before twelve", gold: false },
];

export default function App() {
  const [copied, setCopied] = useState<{ id: string; ok: boolean } | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy(id: string, hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied({ id, ok: true });
    } catch {
      setCopied({ id, ok: false });
    }
  }

  return (
    <main>
      <header className="greeting">
        <svg className="stars" viewBox="0 0 272 160" aria-hidden="true">
          <path d="M136 14Q142 74 202 80Q142 86 136 146Q130 86 70 80Q130 74 136 14Z" />
          <path className="rose" d="M34 22Q36 40 54 42Q36 44 34 62Q32 44 14 42Q32 40 34 22Z" />
          <path className="rose" d="M240 92Q242 110 260 112Q242 114 240 132Q238 114 220 112Q238 110 240 92Z" />
          <path d="M226 14Q227 25 238 26Q227 27 226 38Q225 27 214 26Q225 25 226 14Z" />
        </svg>
        <h1>
          Happy
          <br />
          New Year
        </h1>
        <p>With love, for the year behind us and the one we are about to begin.</p>
        <ul className="swatches">
          {colours.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`} aria-label={`Go to ${c.name}`}>
                <span style={{ background: c.hex }} />
              </a>
            </li>
          ))}
        </ul>
      </header>

      <section>
        <h2>Colours</h2>
        <p className="hint">Tap a colour to copy its code.</p>
        <ul className="colours">
          {colours.map((c) => (
            <li key={c.id} id={c.id}>
              <button
                type="button"
                className={c.dark ? undefined : "on-light"}
                onClick={() => copy(c.id, c.hex)}
                style={{ background: c.hex, color: c.dark ? "var(--cream)" : "var(--plum)" }}
              >
                <strong>{c.name}</strong>
                <span className="code" aria-live="polite">
                  {copied?.id === c.id ? (copied.ok ? "Copied" : "Couldn’t copy") : c.hex}
                </span>
                <span className="use">{c.use}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Cormorant Garamond</h2>
        <p className="hint">Five fixed sizes, two weights.</p>
        <ul className="sizes">
          {sizes.map((s) => (
            <li key={s.name}>
              <p style={{ font: `var(--type-${s.type})`, color: s.gold ? "var(--gold)" : undefined }}>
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
        <h2>All together</h2>
        <p className="note">Sample text, ready for your own words.</p>
        <h3>My love,</h3>
        <p>
          Another year is almost over, and the part I would keep is the time I spent next to you.
        </p>
        <p>
          Thank you for the long talks, the quiet mornings, and every time you made me laugh when I
          needed it.
        </p>
        <p>Whatever the next one brings, I want to meet it with you.</p>
        <p className="close">Happy New Year.<br />I love you.</p>
      </section>
    </main>
  );
}
