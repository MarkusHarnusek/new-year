---
name: New Year
description: A personal New Year greeting, gold and cream on wine and plum
colors:
  wine: "#741a35"
  burgundy: "#4a0d2a"
  plum: "#2a0f3a"
  rose: "#dd7f92"
  blush: "#eebfc4"
  gold: "#f0d29a"
  cream: "#fff3ea"
typography:
  display: { fontFamily: "Libre Baskerville, Georgia, serif", fontSize: "3.25rem", fontWeight: 600, lineHeight: 1.15 }
  title: { fontFamily: "Libre Baskerville, Georgia, serif", fontSize: "2rem", fontWeight: 600, lineHeight: 1.2 }
  heading: { fontFamily: "Libre Baskerville, Georgia, serif", fontSize: "1.5rem", fontWeight: 600, lineHeight: 1.3 }
  body: { fontFamily: "Libre Baskerville, Georgia, serif", fontSize: "1.1875rem", fontWeight: 500, lineHeight: 1.6 }
  small: { fontFamily: "Libre Baskerville, Georgia, serif", fontSize: "1rem", fontWeight: 500, lineHeight: 1.5 }
---

# Design System: New Year

## Overview
The classic New Year greeting: centred, gold on deep red and purple, generous in size. Designed at 390 px wide. Tokens live in `src/theme.css`.

## Colors
- **Wine, Burgundy, Plum:** the background only, as one radial gradient (`--background`) fixed behind the page. Plum is also the text colour on light colours.
- **Candle gold:** titles, lines and stars.
- **Cream:** reading text.
- **Blush:** quiet text and notes.
- **Rose:** small ornaments. At 3.9:1 on wine it is too weak for text. Gold, cream and blush all reach at least 6.6:1.

## Typography
Libre Baskerville, self-hosted. Its letters are wide and open for readability. Nothing goes below 16 px or weight 500.
- **Display** (52 px): the greeting. **Title** (32 px): section titles. **Heading** (24 px): salutation and closing. **Body** (19 px): the letter and the subtitle under the greeting, in cream. **Small** (16 px): notes.
- Digits are always lining. Dark text on a light colour goes up to 600.

## Layout
One column, at most 30rem wide, with 24 px side margins and 96 px above each section. Short text is centred; the letter itself is left-aligned. On the opening page the password pill sits in the middle of the screen, above the phone keyboard.

## Elevation & Depth
Flat. No shadows.

## Shapes
Four-point stars and fine gold lines.

## Components
- **Password pill:** 56 px high, up to 320 px wide, fully rounded, with a 1 px gold border and no fill. Text is Body in cream, the placeholder is blush. A round gold button with a plum arrow sits inside the right end. Focus adds a second gold outline around the pill. A wrong password turns the border rose and shows a Small blush message below.

## Motion
All of it lives in `src/motion.css` and `src/motion.tsx`, on one easing curve (`--ease`).
- **Opening:** the glow rises, the star opens with sparks, light sweeps the title, and a gold light opens into the password pill.
- **Fireworks:** drawn on a canvas (`src/Fireworks.tsx`) low on the opening page, below the password pill, in gold, rose, blush and cream. Rockets rise and burst continuously, with no fade or cut at the top.
- **Password:** the arrow becomes a turning star while checking. A wrong password shakes the pill once. The right one fades out the star, title and pill while the small fireworks carry on. One rocket climbs and bursts across the whole screen in every spark colour, and the small fireworks fade out just as it bursts. The letter starts to appear half a second before the last spark is gone, when the sparks are barely visible, and has no fireworks after that.
- **Scrolling:** titles sweep in and the letter lights up word by word. The glow crosses from the top of the screen to the bottom; browsers without scroll timelines keep the top glow.
- **Touch:** a star gives sparks when tapped.
- **Reduced motion:** short fades only, no loops, no sparks, no fireworks.

## Do's and Don'ts
- **Do** use only the five sizes and two weights (500 and 600), plus 700 for `<strong>`.
- **Don't** set text in Rose or place long text in Gold.
- **Do** let every animation read as light from the gold star, and play each entrance once.
- **Don't** loop anything except the fireworks on the opening page and the faint background stars. Keep the stars in the side margins, off the text.
- **Don't** add bounce, parallax or movement longer than about a second, except the fireworks.
