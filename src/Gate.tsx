import { useRef, useState, type FormEvent } from "react";
import { unseal } from "./crypto";
import { Fireworks } from "./Fireworks";
import sealed from "./letter.json";
import { BIG_STAR, Stars } from "./motion";

type State = "idle" | "checking" | "wrong" | "failed" | "open";

const MESSAGES: Partial<Record<State, string>> = {
  wrong: "That’s not it. Try again.",
  failed: "This browser couldn’t open it. Try Safari or Chrome.",
};

type Props = { onOpen: (letter: string) => void; onPlay: () => void };

export function Gate({ onOpen, onPlay }: Props) {
  const [password, setPassword] = useState("");
  const [state, setState] = useState<State>("idle");
  const input = useRef<HTMLInputElement>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (state === "checking" || state === "open") return;
    if (!password) {
      input.current?.focus();
      return;
    }
    setState("checking");
    try {
      const text = await unseal(sealed, password);
      if (text === null) {
        setState("wrong");
        input.current?.focus();
        input.current?.select();
        return;
      }
      // Leaving the field also closes the phone keyboard.
      (document.activeElement as HTMLElement | null)?.blur();
      setState("open");
      onOpen(text);
    } catch {
      setState("failed");
    }
  }

  return (
    <main className="gate" data-state={state}>
      <Fireworks />
      <header>
        <Stars />
        <h1>
          Happy
          <br />
          New Year
        </h1>
        <p className="subtitle">This is meant for <strong>you</strong> and <strong>only</strong> you.<br></br><strong>Only</strong> you <strong>know</strong> how to access this &lt;3.</p>
      </header>

      <div className="entry">
        <form className="pill" onSubmit={submit}>
          <input
            ref={input}
            type="password"
            aria-label="Password"
            placeholder="Password"
            aria-invalid={state === "wrong"}
            aria-describedby="gate-message"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            readOnly={state === "checking" || state === "open"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (state === "wrong" || state === "failed") setState("idle");
            }}
          />
          <button type="submit" aria-label="Open">
            {state === "checking" || state === "open" ? (
              <svg key="star" className="turning" viewBox="0 0 132 132" aria-hidden="true">
                <path d={BIG_STAR} fill="currentColor" />
              </svg>
            ) : (
              <svg key="arrow" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            )}
          </button>
        </form>
      </div>

      <div>
        <p id="gate-message" className="message" role="status">
          {MESSAGES[state]}
        </p>
        <button
          type="button"
          className="outlined play"
          disabled={state === "checking" || state === "open"}
          onClick={onPlay}
        >
          Play with the cats
        </button>
      </div>
    </main>
  );
}
