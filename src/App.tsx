import { useCallback, useState } from "react";
import { Countdown, UNLOCK } from "./Countdown";
import { Finale } from "./Fireworks";
import { Games } from "./Games";
import { Gate } from "./Gate";
import { Letter } from "./Letter";
import { Sky } from "./motion";
import "./App.css";
import "./motion.css";

export default function App() {
  // Written so that a mistyped date opens the page instead of locking it for good.
  const [waiting, setWaiting] = useState(() => Date.now() < UNLOCK);
  const [playing, setPlaying] = useState(false); // the cat games, opened from the password page
  const [letter, setLetter] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const open = useCallback(() => setWaiting(false), []);
  const reveal = useCallback(() => setRevealed(true), []);

  let page = <Gate onOpen={setLetter} onPlay={() => setPlaying(true)} />;
  if (waiting) page = <Countdown onOpen={open} />;
  else if (letter !== null && revealed) page = <Letter text={letter} />;
  else if (playing) page = <Games onBack={() => setPlaying(false)} />;

  return (
    <>
      <Sky hearts={letter !== null && revealed} />
      {/* Outside the page below, so the last sparks keep falling behind the letter. */}
      {letter !== null && <Finale onReveal={reveal} />}
      {page}
    </>
  );
}
