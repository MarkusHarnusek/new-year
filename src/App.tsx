import { useCallback, useState } from "react";
import { Finale } from "./Fireworks";
import { Gate } from "./Gate";
import { Letter } from "./Letter";
import { Sky } from "./motion";
import "./App.css";
import "./motion.css";

export default function App() {
  const [letter, setLetter] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const reveal = useCallback(() => setRevealed(true), []);

  return (
    <>
      <Sky />
      {/* Outside the switch below, so the last sparks keep falling behind the letter. */}
      {letter !== null && <Finale onReveal={reveal} />}
      {letter !== null && revealed ? <Letter text={letter} /> : <Gate onOpen={setLetter} />}
    </>
  );
}
