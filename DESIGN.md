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
- **Rose:** ornaments, including the outline hearts in the letter. At 3.9:1 on wine it is too weak for text. Gold, cream and blush all reach at least 6.6:1.

## Typography
Libre Baskerville, self-hosted. Its letters are wide and open for readability. Nothing goes below 16 px or weight 500.
- **Display** (52 px): the greeting. **Title** (32 px): section titles. **Heading** (24 px): salutation and closing. **Body** (19 px): the letter and the subtitle under the greeting, in cream. **Small** (16 px): notes.
- Digits are always lining. Dark text on a light colour goes up to 600.

## Layout
One column, at most 30rem wide, with 24 px side margins and 96 px above each section. Short text is centred; the letter itself is left-aligned. On the opening page the password pill sits in the middle of the screen, above the phone keyboard.

## Elevation & Depth
Flat. No shadows.

## Shapes
Four-point stars on the opening page, outline hearts in the letter (never filled), and fine gold lines.

## Components
- **Countdown:** the page before midnight. The star, one Body line in cream, and three equal columns for hours, minutes and seconds in the style of the counter, with two-digit numbers in Display. All of it is centred on the screen, with an outlined gold "I'm bored" button below.
- **Cat games:** the button opens them (`src/Cats.tsx`) in the space below the countdown, which moves to the top with its star at half size. One of two is chosen at random each time: Star Catcher (drag the cat to falling stars and hearts, with room for the thumb below it; until the first touch, a half-transparent white thumbprint moves gently left and right with the cat to show how) or Peekaboo (tap cats as they look out of gift boxes). There is no score, no way to lose and no sound. Cats are flat SVG in the palette colours, in four coats: cream, gold, blush and a rose-brown tuxedo. Callouts such as "meooww :3" are cream speech bubbles in Small plum text, tilted at random. The six gift boxes each have their own pair of palette colours, in a random order.
- **Games page:** the same games after midnight (`src/Games.tsx`), opened by an outlined gold "Play with the cats" button below the password pill. A "Back to the password" button takes the place of the countdown, and a switch above the game changes between the two: a gold outline with the chosen half filled gold and its text in plum. The games under the countdown stay random, without the switch.
- **Password pill:** 56 px high, up to 320 px wide, fully rounded, with a 1 px gold border and no fill. Text is Body in cream, the placeholder is blush. A round gold button with a plum arrow sits inside the right end. Focus adds a second gold outline around the pill. A wrong password turns the border rose and shows a Small blush message below.
- **Counter:** four equal columns for days, hours, minutes and seconds, split by faint gold lines. Numbers are Title in gold with equal-width digits, units are Small in blush, and the short lines above and below are Body in cream. The digits change without animation.
- **Scroll hint:** a small rose outline heart at the foot of the letter screen, under a Small blush note. It never covers text.

## Motion
All of it lives in `src/motion.css` and `src/motion.tsx`, on one easing curve (`--ease`).
- **Midnight:** the countdown holds at zero while the star draws in, then the star bursts: gold light and sparks cross the whole screen as the text fades (about two seconds in all), and the opening follows. It plays only for someone watching the countdown; after midnight the site starts at the opening page.
- **Cat games:** the countdown moves up in 0.9 seconds, then the games fade in. A caught star or tapped cat gives closed, happy eyes and a rising star or hearts, and sometimes a callout: about half of the catches and a quarter of the taps. At midnight the games fade out and the countdown returns to the middle for the burst.
- **Opening:** the glow rises, the star opens with sparks, light sweeps the title, and a gold light opens into the password pill.
- **Fireworks:** drawn on a canvas (`src/Fireworks.tsx`) low on the opening page, below the password pill, in gold, rose, blush and cream. Rockets rise and burst continuously, with no fade or cut at the top.
- **Password:** the arrow becomes a turning star while checking. A wrong password shakes the pill once. The right one fades out the star, title and pill while the small fireworks carry on. One rocket climbs and bursts across the whole screen in every spark colour, and the small fireworks fade out just as it bursts. The letter starts to appear half a second before the last spark is gone, when the sparks are barely visible, and has no fireworks after that.
- **Scrolling:** titles sweep in and the letter lights up word by word as each line rises above the lower fifth of the screen. Everything appears in reading order at one steady pace, and a paragraph finishes before anything after it starts. Fast scrolling never speeds it up: lines already off the top are filled in, and typing resumes at the first visible line. The opening page does not scroll. The glow crosses from the top of the screen to the bottom; browsers without scroll timelines keep the top glow.
- **Heart:** a line slowly draws the outline heart when you reach it (about three seconds). As it closes, small outline hearts float up one after another and fade.
- **Scroll hint:** fades in a second after the typing has caught up with the scrolling, drifts gently down and up, and fades out when typing resumes. It does not show at the end of the letter.
- **Touch:** the star gives sparks when tapped. The heart draws itself again over a faint outline.
- **Reduced motion:** short fades only, no loops, no sparks, no fireworks. The cat games stay playable: stars fall straight down cats appear without sliding, and the thumb tip stands still.

## Do's and Don'ts
- **Do** use only the five sizes and two weights (500 and 600), plus 700 for `<strong>`, which is also gold (`**text**` in the letter).
- **Don't** set text in Rose or place long text in Gold.
- **Do** let every animation read as light from the gold star or the heart, and play each entrance once.
- **Don't** loop anything except the cat games, the fireworks on the opening page, the scroll hint, and the faint background stars and hearts. Keep the background ones in the side margins, off the text.
- **Don't** add bounce, parallax or movement longer than about a second, except the midnight burst, the fireworks and the heart.
