import { useRef, useState, type FormEvent } from "react";
import { unseal } from "./crypto";
import { Fireworks } from "./Fireworks";
import sealed from "./letter.json";
import { BIG_STAR, Star } from "./motion";

type State = "idle" | "checking" | "wrong" | "failed" | "open";

const MESSAGES: Partial<Record<State, string>> = {
  wrong: "That’s not it. Try again.",
  failed: "This browser couldn’t open it. Try Safari or Chrome.",
};

export function Gate({ onOpen }: { onOpen: (letter: string) => void }) {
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
        <div className="stars">
          <Star />
          <svg viewBox="0 0 272 160" aria-hidden="true">
            <path className="rose" d="M34 22Q36 40 54 42Q36 44 34 62Q32 44 14 42Q32 40 34 22Z" />
            <path
              className="rose"
              d="M240 92Q242 110 260 112Q242 114 240 132Q238 114 220 112Q238 110 240 92Z"
            />
            <path d="M226 14Q227 25 238 26Q227 27 226 38Q225 27 214 26Q225 25 226 14Z" />
          </svg>
        </div>
        <h1>
          Happy
          <br />
          New Year
        </h1>
        <p className="subtitle">This is meant for <strong>you</strong> and <strong>only</strong> you.<br></br>Only you know how to access this &lt;3.</p>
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

      <p id="gate-message" className="message" role="status">
        {MESSAGES[state]}
      </p>
    </main>
  );
}
