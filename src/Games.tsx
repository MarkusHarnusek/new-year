import { Cats } from "./Cats";
import { PLAYING } from "./Countdown";
import { Stars, rich } from "./motion";

/** The cat games after midnight: laid out like the countdown, with a way back in its place. */
export function Games({ onBack }: { onBack: () => void }) {
  return (
    <main className="wait" data-state="playing">
      <div className="clock">
        <Stars />
        <p className="text">
          <span>{rich(PLAYING)}</span>
        </p>
        <button type="button" className="outlined back" onClick={onBack}>
          Back to the password
        </button>
      </div>
      <Cats choose />
    </main>
  );
}
