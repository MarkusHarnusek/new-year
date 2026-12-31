import { useEffect, useRef } from "react";

const COLOURS = ["#f0d29a", "#dd7f92", "#eebfc4", "#fff3ea"]; // gold, rose, blush, cream
const RISE = 0.95; // seconds a rocket climbs
const DRAG = 2.6; // how quickly sparks slow down
const TAIL = 0.17; // seconds of flight drawn as a streak
const FIRST = 1.4; // seconds before the first rocket, once the pill has opened

// The finale, in seconds after the password is accepted. The small fireworks fade out
// as it bursts: keep .gate[data-state="open"] .fireworks in motion.css in step.
const FINALE_LAUNCH = 0.75; // the page has faded out
const FINALE_RISE = 1.1;
const FINALE_LIFE = 2.6; // longest spark
const FINALE_OVERLAP = 0.5; // the letter starts this long before the last spark is gone

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Spark {
  vx: number;
  vy: number;
  life: number;
  colour: string;
}

interface Firework {
  start: number; // launch time in seconds
  rise: number;
  x: number;
  y: number;
  drift: number;
  radius: number;
  fall: number; // px/s², gravity on the sparks
  line: number;
  colour: string;
  sparks: Spark[];
}

const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = () => COLOURS[Math.floor(Math.random() * COLOURS.length)];

/** An ordinary firework. x and y are fractions of the canvas. */
function small(x: number, y: number, width: number, height: number, start: number): Firework {
  const radius = Math.min(width * 0.42, height * 0.17, 210) * between(0.75, 1);
  const colour = pick();
  const accent = pick();
  const sparks = Array.from({ length: 100 }, () => {
    const angle = Math.random() * Math.PI * 2;
    // Mostly near the rim, like a sphere of light seen from the side.
    const speed = radius * DRAG * Math.sqrt(between(0.12, 1));
    return {
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: between(1.3, 2.2),
      colour: Math.random() < 0.3 ? accent : colour,
    };
  });
  return {
    start,
    rise: RISE,
    x: x * width,
    y: y * height,
    drift: between(-24, 24),
    radius,
    fall: 42,
    line: 1.75,
    colour,
    sparks,
  };
}

/** The finale: one firework in every colour that reaches past the corners of the screen. */
function big(width: number, height: number): Firework {
  const radius = Math.hypot(width, height) * 0.62;
  const sparks = Array.from({ length: 460 }, () => {
    const angle = Math.random() * Math.PI * 2;
    // Spread evenly over the whole disc, so no part of the screen stays empty.
    const speed = radius * DRAG * Math.sqrt(between(0.01, 1));
    return {
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: between(1.6, FINALE_LIFE),
      colour: pick(),
    };
  });
  return {
    start: FINALE_LAUNCH,
    rise: FINALE_RISE,
    x: width / 2,
    y: height * 0.45,
    drift: 0,
    radius,
    fall: 60,
    line: 2.5,
    colour: COLOURS[0],
    sparks,
  };
}

function draw(ctx: CanvasRenderingContext2D, f: Firework, now: number, height: number) {
  const age = now - f.start;
  if (age < 0) return;

  if (age < f.rise) {
    const at = (t: number) => {
      const left = (1 - Math.max(t, 0) / f.rise) ** 2;
      return [f.x + f.drift * left, f.y + (height - f.y) * left] as const;
    };
    ctx.globalAlpha = 0.8 * (1 - (age / f.rise) ** 4);
    ctx.strokeStyle = COLOURS[0];
    ctx.lineWidth = f.line;
    ctx.beginPath();
    ctx.moveTo(...at(age - TAIL));
    ctx.lineTo(...at(age));
    ctx.stroke();
    return;
  }

  const t = age - f.rise;

  // A soft glow where it bursts.
  if (t < 0.6) {
    const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 0.7);
    glow.addColorStop(0, f.colour);
    glow.addColorStop(1, `${f.colour}00`);
    ctx.globalAlpha = 0.28 * (1 - t / 0.6) ** 2;
    ctx.fillStyle = glow;
    ctx.fillRect(f.x - f.radius, f.y - f.radius, f.radius * 2, f.radius * 2);
  }

  ctx.lineWidth = f.line;
  const before = Math.max(t - TAIL, 0);
  const reach = (1 - Math.exp(-DRAG * t)) / DRAG;
  const reachBefore = (1 - Math.exp(-DRAG * before)) / DRAG;
  for (const s of f.sparks) {
    if (t >= s.life) continue;
    ctx.globalAlpha = (1 - t / s.life) ** 0.8;
    ctx.strokeStyle = s.colour;
    ctx.beginPath();
    ctx.moveTo(f.x + s.vx * reachBefore, f.y + s.vy * reachBefore + (f.fall * before * before) / 2);
    ctx.lineTo(f.x + s.vx * reach, f.y + s.vy * reach + (f.fall * t * t) / 2);
    ctx.stroke();
  }
}

/** Runs `step` on every frame until it returns false. Returns the clean-up. */
function animate(
  el: HTMLCanvasElement,
  step: (ctx: CanvasRenderingContext2D, now: number, width: number, height: number) => boolean,
) {
  const ctx = el.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const resize = () => {
    const scale = Math.min(devicePixelRatio, 2);
    width = el.clientWidth;
    height = el.clientHeight;
    el.width = Math.round(width * scale);
    el.height = Math.round(height * scale);
    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    ctx.globalCompositeOperation = "lighter";
  };
  const observer = new ResizeObserver(resize);
  observer.observe(el);
  resize();

  let now = 0;
  let last = performance.now();
  let frame = 0;
  const tick = (time: number) => {
    // Capped, so a hidden tab resumes where it stopped.
    now += Math.min(Math.max(time - last, 0) / 1000, 0.05);
    last = time;
    ctx.clearRect(0, 0, width, height);
    if (step(ctx, now, width, height)) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}

/** Continuous fireworks low on the opening page, below the password. */
export function Fireworks() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const faded = useRef(false);

  useEffect(() => {
    if (!canvas.current || calm()) return;
    let fireworks: Firework[] = [];
    let next = FIRST;
    let place = Math.random();

    return animate(canvas.current, (ctx, now, width, height) => {
      if (now >= next) {
        // Golden-ratio steps spread the bursts evenly without a visible pattern.
        place = (place + 0.618) % 1;
        fireworks.push(small(0.12 + place * 0.76, between(0.85, 0.94), width, height, now));
        // Wider screens need more of them to look as full.
        next = now + between(0.4, 0.75) / Math.min(Math.max(width / 420, 1), 2.5);
      }
      fireworks = fireworks.filter((f) => now - f.start < f.rise + 2.2);
      for (const f of fireworks) draw(ctx, f, now, height);
      return !faded.current;
    });
  }, []);

  return (
    <canvas
      ref={canvas}
      className="fireworks"
      aria-hidden="true"
      // Its only transition is the fade-out. Stopping leaves the phone free for the finale.
      onTransitionEnd={() => {
        faded.current = true;
      }}
    />
  );
}

/** One rocket, then one firework across the whole screen. Calls `onReveal` when the sparks are barely visible. */
export function Finale({ onReveal }: { onReveal: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Without the firework, only wait for the page to fade out.
    if (calm() || !canvas.current?.getContext("2d")) {
      const timer = setTimeout(onReveal, 700);
      return () => clearTimeout(timer);
    }
    const end = FINALE_LAUNCH + FINALE_RISE + FINALE_LIFE;
    let firework: Firework | null = null;
    let revealed = false;

    return animate(canvas.current, (ctx, now, width, height) => {
      if (now < FINALE_LAUNCH) return true;
      firework ??= big(width, height);
      draw(ctx, firework, now, height);
      if (!revealed && now >= end - FINALE_OVERLAP) {
        revealed = true;
        onReveal();
      }
      return now < end;
    });
  }, [onReveal]);

  return <canvas ref={canvas} className="finale" aria-hidden="true" />;
}
