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
  display: { fontFamily: "Cormorant Garamond, Georgia, serif", fontSize: "4rem", fontWeight: 700, lineHeight: 1 }
  title: { fontFamily: "Cormorant Garamond, Georgia, serif", fontSize: "2.5rem", fontWeight: 700, lineHeight: 1.1 }
  heading: { fontFamily: "Cormorant Garamond, Georgia, serif", fontSize: "1.75rem", fontWeight: 700, lineHeight: 1.2 }
  body: { fontFamily: "Cormorant Garamond, Georgia, serif", fontSize: "1.375rem", fontWeight: 600, lineHeight: 1.45 }
  small: { fontFamily: "Cormorant Garamond, Georgia, serif", fontSize: "1.125rem", fontWeight: 600, lineHeight: 1.4 }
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
Cormorant Garamond, self-hosted. Its letters are small for their size and its regular weight is thin, so nothing goes below 18 px or weight 600.
- **Display** (64 px): the greeting. **Title** (40 px): section titles. **Heading** (28 px): salutation and closing. **Body** (22 px): the letter. **Small** (18 px): notes.
- Digits are always lining. Dark text on a light colour goes up to 700.

## Layout
One column, at most 30rem wide, with 24 px side margins and 96 px above each section. Short text is centred; the letter itself is left-aligned.

## Elevation & Depth
Flat. No shadows.

## Shapes
Four-point stars and fine gold lines. Colour strips have square corners.

## Motion
All of it lives in `src/motion.css` and `src/motion.tsx`, on one easing curve (`--ease`).
- **Opening:** the glow rises, the star opens with sparks, light sweeps the title, the line draws, the swatches spread from the centre.
- **Scrolling:** titles sweep in, colour strips pour from the left, type samples grow from 18 px to their size, the letter lights up word by word. The glow crosses from the top of the screen to the bottom; browsers without scroll timelines keep the top glow.
- **Touch:** colours ripple from the finger, and a star gives sparks when tapped.
- **Reduced motion:** short fades only, no loops, no sparks.

## Do's and Don'ts
- **Do** use only the five sizes and two weights.
- **Don't** set text in Rose or place long text in Gold.
- **Do** let every animation read as light from the gold star, and play each entrance once.
- **Don't** loop anything except the faint background stars, and keep those in the side margins, off the text.
- **Don't** add bounce, parallax or movement longer than about a second.
