import { useEffect, useRef, useState } from "react";
import { BIG_STAR, HEART, vars } from "./motion";

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const between = (min: number, max: number) => min + Math.random() * (max - min);

const COATS = [
  { fur: "var(--cream)", mark: "var(--gold)" },
  { fur: "var(--gold)", mark: "var(--cream)" },
  { fur: "var(--blush)", mark: "var(--cream)" },
  // Markings become a blaze, muzzle and socks instead of stripes.
  { fur: "color-mix(in srgb, var(--rose) 60%, var(--burgundy))", mark: "var(--cream)", tuxedo: true },
];

const coat = ({ fur, mark, tuxedo }: (typeof COATS)[number]) =>
  vars({
    "--fur": fur,
    "--mark": mark,
    "--stripes": tuxedo ? "none" : mark,
    "--blaze": tuxedo ? mark : "none",
    "--paw": tuxedo ? mark : fur,
  });

// Share of catches and taps that get a callout.
const CATCH_CALLOUTS = 0.5;
const TAP_CALLOUTS = 0.25;
const FACES = 0.4; // share of callouts that end in :3

const stretch = (letter: string, max: number) => letter.repeat(Math.ceil(Math.random() * max));

const SOUNDS = [
  () => `m${stretch("e", 2)}${stretch("o", 4)}${stretch("w", 4)}`,
  () => `purr${stretch("r", 5)}`,
  () => `ny${stretch("a", 4)}`,
];

interface Words {
  id: number; // a new one plays the entrance again
  text: string;
  tilt: number; // degrees
}

let said = 0;

/** What a cat says, or null when it keeps quiet. */
function say(chance: number): Words | null {
  if (Math.random() >= chance) return null;
  const text = pick(SOUNDS)() + (Math.random() < FACES ? " :3" : "");
  return { id: said++, text, tilt: between(4, 16) * (Math.random() < 0.5 ? -1 : 1) };
}

/** A small speech bubble that fades by itself. */
function Callout({ words }: { words: Words }) {
  return (
    <span className="callout" style={{ rotate: `${words.tilt}deg` }} aria-hidden="true">
      {words.text}
    </span>
  );
}

/** A cat's head, about 90 by 84 units, centred on x = 60. An ancestor with data-happy closes the eyes. */
function Head() {
  return (
    <>
      <path className="fur" d="M25 52L22 17Q22 12 27 14L53 31ZM95 52L98 17Q98 12 93 14L67 31Z" />
      <path className="pink" d="M31 40L29 23L44 32ZM89 40L91 23L76 32Z" />
      <ellipse className="fur" cx="60" cy="62" rx="42" ry="34" />
      <path className="blaze" d="M60 34Q57 54 41 70Q34 84 48 92Q60 97 72 92Q86 84 79 70Q63 54 60 34Z" />
      <path className="mark" d="M60 31V43M48 33L50 42M72 33L70 42" />
      <g className="open">
        <ellipse cx="43" cy="61" rx="5" ry="6.5" />
        <ellipse cx="77" cy="61" rx="5" ry="6.5" />
        <circle className="glint" cx="45" cy="58.5" r="1.8" />
        <circle className="glint" cx="79" cy="58.5" r="1.8" />
      </g>
      <path className="ink closed" d="M36 63Q43 54 50 63M70 63Q77 54 84 63" />
      <path className="pink" d="M55.5 69H64.5L60 74.5Z" />
      <path className="ink" d="M51 77Q55.5 82 60 75Q64.5 82 69 77" />
      <path className="ink whiskers" d="M30 70L12 67M30 76L13 79M90 70L108 67M90 76L107 79" />
    </>
  );
}

// ---------- Star Catcher ----------

const FALLING = 8; // stars and hearts that can be on the screen at once
const ITEM = 34; // px, as .falling in App.css
const CAT_WIDTH = 104; // px, as .catcher .cat in App.css
const THUMB = 88; // px below the cat for the thumb, as --thumb in App.css
const START = -64; // px from the top of the game, so stars appear from behind the hint
const SWING = 0.14; // how far the tip goes to each side, as a share of the width
const DEMO = 3.2; // seconds the tip takes to go left, right and back
const REACH = 54; // px to either side of the cat that still counts as a catch
const OVERHANG = 12; // px a callout may reach past the side of the game
const HAPPY = 0.6; // seconds of joy after a catch

const RIDGES = [2.5, 7, 11.5, 16, 20.5, 25]; // radii of the lines in the thumbprint

/** Drag the cat to catch falling stars and hearts. Nothing is lost by missing one. */
function StarCatcher() {
  const arena = useRef<HTMLDivElement>(null);
  const cat = useRef<HTMLDivElement>(null);
  const [look] = useState(() => pick(COATS));
  const [words, setWords] = useState<Words | null>(null);
  const voice = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const target = useRef<number | null>(null); // where the finger is, in px from the left; null before the first touch

  useEffect(() => {
    const field = arena.current!;
    const walker = cat.current!;
    const speech = voice.current!;
    const thumb = tip.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = [...field.querySelectorAll<SVGSVGElement>(".falling")].map((el) => ({
      el,
      falling: false,
      free: 0, // may fall again from this time on
      x: 0,
      y: 0,
      speed: 0,
      phase: 0,
    }));

    let now = 0;
    let last = performance.now();
    let next = 0.9; // the page has settled by then
    let happyUntil = 0;
    let x = field.clientWidth / 2;
    let frame = 0;

    const tick = (time: number) => {
      // Capped, so a hidden tab resumes where it stopped.
      const step = Math.min(Math.max(time - last, 0) / 1000, 0.05);
      last = time;
      now += step;
      const width = field.clientWidth;
      const ground = field.clientHeight - THUMB;

      const edge = Math.min(CAT_WIDTH, width) / 2;
      // Until the first touch, the thumb and the cat show how to play.
      const swing = calm ? 0 : Math.sin((now / DEMO) * Math.PI * 2) * width * SWING;
      const wish = target.current ?? width / 2 - swing;
      const goal = Math.min(Math.max(wish, edge), width - edge);
      x += (goal - x) * (1 - Math.exp(-14 * step));
      walker.style.transform = `translateX(${x - CAT_WIDTH / 2}px)`;

      thumb.style.transform = `translateX(${x}px)`;
      thumb.toggleAttribute("data-done", target.current !== null);

      // The callout follows the cat, but stops where it would leave the screen.
      const bubble = speech.firstElementChild as HTMLElement | null;
      if (bubble) {
        const side = bubble.offsetWidth / 2 - OVERHANG;
        speech.style.transform = `translateX(${Math.min(Math.max(x, side), width - side)}px)`;
      }

      if (now >= next) {
        const ready = items.filter((item) => !item.falling && now >= item.free);
        const item = pick(ready);
        if (item) {
          item.falling = true;
          item.x = between(ITEM, width - ITEM);
          item.y = START;
          item.speed = between(95, 165);
          item.phase = between(0, Math.PI * 2);
        }
        next = now + between(0.55, 1);
      }

      for (const item of items) {
        if (!item.falling) continue;
        item.y += item.speed * step;
        const sway = calm ? 0 : Math.sin(now * 2 + item.phase);
        const left = item.x + sway * 12;
        const place = `translate(${left - ITEM / 2}px, ${item.y - ITEM / 2}px)`;
        item.el.style.transform = `${place} rotate(${sway * 14}deg)`;
        // Fades in at the top and out at the ground.
        item.el.style.opacity = String(
          Math.max(0, Math.min(1, (item.y - START) / 40, (ground - item.y) / 40)),
        );

        const caught =
          Math.abs(left - x) < REACH && item.y > ground - 118 && item.y < ground - 40;
        if (caught) {
          happyUntil = now + HAPPY;
          const sound = say(CATCH_CALLOUTS);
          if (sound) setWords(sound);
          item.el.animate(
            [
              { opacity: 1, transform: place },
              { opacity: 0, transform: calm ? place : `${place} translateY(-64px) scale(1.7)` },
            ],
            { duration: 550, easing: "ease-out" },
          );
        }
        if (caught || item.y > ground) {
          item.falling = false;
          item.free = now + 0.6; // the catch has faded out
          item.el.style.opacity = "0";
        }
      }
      walker.toggleAttribute("data-happy", now < happyUntil);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    target.current = event.clientX - event.currentTarget.getBoundingClientRect().left;
  };

  return (
    <div className="arena catcher" ref={arena} onPointerDown={follow} onPointerMove={follow}>
      {Array.from({ length: FALLING }, (_, i) => (
        <svg key={i} className={i % 3 ? "falling" : "falling love"} viewBox="0 0 132 132" aria-hidden="true">
          <path d={i % 3 ? BIG_STAR : HEART} />
        </svg>
      ))}
      <div className="cat" ref={cat} style={coat(look)}>
        <svg viewBox="0 0 120 150" role="img" aria-label="A cat">
          <path className="tail" d="M88 136Q116 134 108 110Q105 100 113 96" />
          <path className="fur" d="M60 82Q92 88 92 128Q92 148 74 148H46Q28 148 28 128Q28 88 60 82Z" />
          <ellipse className="mark-fill" cx="60" cy="122" rx="16" ry="20" />
          <Head />
          {/* Paws up, ready to catch. */}
          <ellipse className="fur paw" cx="30" cy="100" rx="9" ry="12" transform="rotate(-24 30 100)" />
          <ellipse className="fur paw" cx="90" cy="100" rx="9" ry="12" transform="rotate(24 90 100)" />
        </svg>
      </div>
      <div className="tip" ref={tip} aria-hidden="true">
        <svg viewBox="0 0 120 88">
          <clipPath id="print">
            <ellipse cx="60" cy="44" rx="23" ry="31" />
          </clipPath>
          <ellipse className="pad" cx="60" cy="44" rx="23" ry="31" />
          <g clipPath="url(#print)">
            {RIDGES.map((r) => (
              <path
                key={r}
                // Longer ridges break in other places, as on a real print.
                strokeDasharray={`${18 + r * 1.7} 3.5`}
                d={`M${60 - r} 82Q${58 - r} 60 ${60 - r} 46A${r} ${r * 1.25} 0 0 1 ${60 + r} 46Q${62 + r} 60 ${58 + r} 82`}
              />
            ))}
          </g>
        </svg>
      </div>
      <div className="voice" ref={voice}>
        {words && <Callout key={words.id} words={words} />}
      </div>
    </div>
  );
}

// ---------- Peekaboo ----------

// One gift box each: paper, then ribbon and edges.
const WRAPS = [
  ["var(--wine)", "var(--gold)"],
  ["var(--rose)", "var(--cream)"],
  ["var(--gold)", "var(--wine)"],
  ["var(--cream)", "var(--rose)"],
  ["var(--blush)", "var(--burgundy)"],
  ["var(--plum)", "var(--blush)"],
];

/** The same items in a random order. */
function shuffle<T>(list: T[]) {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

const LOVE = [
  [-1.75, 3.5, 0],
  [0.25, 4.5, 0.08],
  [2, 3.25, 0.16],
]; // hearts from a tapped cat: sideways rem, up rem, delay s

/** A gift box. A cat looks out now and then, and is delighted by a tap. */
function GiftBox({ index, wrap: [paper, ribbon] }: { index: number; wrap: string[] }) {
  const [mood, setMood] = useState<"hiding" | "peeking" | "happy">("hiding");
  const [look, setLook] = useState(COATS[0]);
  const [words, setWords] = useState<Words | null>(null);
  const first = useRef(true);

  useEffect(() => {
    let wait = between(1200, 4200);
    if (mood === "peeking") wait = between(1700, 2700);
    else if (mood === "happy") wait = 1400;
    // The first cats come out one after another, in no obvious order.
    else if (first.current) wait = 900 + ((index * 5 + 1) % WRAPS.length) * 650;

    const timer = setTimeout(() => {
      first.current = false;
      if (mood === "hiding") setLook(pick(COATS));
      setMood(mood === "hiding" ? "peeking" : "hiding");
    }, wait);
    return () => clearTimeout(timer);
  }, [mood, index]);

  const boop = () => {
    if (mood !== "peeking") return;
    setMood("happy");
    setWords(say(TAP_CALLOUTS));
  };

  return (
    <button
      type="button"
      className="box"
      style={vars({ "--paper": paper, "--ribbon": ribbon })}
      data-mood={mood}
      data-happy={mood === "happy" || undefined}
      aria-label={mood === "hiding" ? "Gift box" : "Cat in a gift box"}
      // At the first touch, because a cat may hide before the finger lifts. Clicks serve keyboards.
      onPointerDown={boop}
      onClick={boop}
    >
      <svg viewBox="0 0 120 140" style={coat(look)} aria-hidden="true">
        <clipPath id={`box-${index}`}>
          <rect x="-10" y="-10" width="140" height="102" />
        </clipPath>
        <g clipPath={`url(#box-${index})`}>
          <g className="peek">
            <Head />
            <ellipse className="fur paw" cx="32" cy="92" rx="10" ry="8" />
            <ellipse className="fur paw" cx="88" cy="92" rx="10" ry="8" />
          </g>
        </g>
        <path className="carton" d="M14 102H106V133Q106 138 101 138H19Q14 138 14 133Z" />
        <path className="ribbon" d="M53 102H67V138H53Z" />
        <rect className="carton" x="8" y="91" width="104" height="13" rx="3" />
        <path className="ribbon" d="M53 91H67V104H53Z" />
      </svg>
      {mood === "happy" && (
        <span className="love" aria-hidden="true">
          {LOVE.map(([x, y, delay]) => (
            <svg
              key={x}
              viewBox="0 0 132 132"
              style={vars({ "--x": `${x}rem`, "--y": `${-y}rem`, "--delay": `${delay}s` })}
            >
              <path d={HEART} />
            </svg>
          ))}
        </span>
      )}
      {words && <Callout key={words.id} words={words} />}
    </button>
  );
}

function Peekaboo() {
  const [wraps] = useState(() => shuffle(WRAPS));
  return (
    <div className="arena boxes">
      {wraps.map((wrap, i) => (
        <GiftBox key={i} index={i} wrap={wrap} />
      ))}
    </div>
  );
}

// ---------- Both ----------

const GAMES = [
  { name: "Star Catcher", hint: "Drag meeehhh :3. Meow meow wants stars and hearts!!", Game: StarCatcher },
  { name: "Peekaboo", hint: "Pat the kitties before they hide in their box ;)", Game: Peekaboo },
];

/**
 * One of two small games, chosen at random. Neither keeps score.
 * With `choose`, a switch above the game changes it.
 */
export function Cats({ choose = false }: { choose?: boolean }) {
  const [game, setGame] = useState(() => pick(GAMES));
  const { name, hint, Game } = game;
  return (
    <section className={choose ? "cats choose" : "cats"} aria-label={name}>
      {choose && (
        <div className="switch" role="group" aria-label="Game">
          {GAMES.map((g) => (
            <button key={g.name} type="button" aria-pressed={g === game} onClick={() => setGame(g)}>
              {g.name}
            </button>
          ))}
        </div>
      )}
      <p className="note">{hint}</p>
      <Game />
    </section>
  );
}
