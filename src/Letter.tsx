import { useEffect, useRef, type ReactNode } from "react";
import { Counter } from "./Counter";
import { Heart, ScrollHint, Words, rich, useReveal } from "./motion";

/**
 * Turns one block of LETTER.md into an element. Blocks are separated by blank lines:
 * "# " title, "## " heading, "> " closing lines, "---" heart, "@since" counter, anything else a paragraph.
 * "**text**" is bold in all of them.
 *
 * Counter format, with the UTC offset: "@since 2000-01-31T18:00+01:00 Text above | Text below".
 * Without the "|", the text goes below.
 */
const COUNTER = /^@since\s+(\S+)\s*([\s\S]*)$/;

function block(source: string, key: number): ReactNode {
  if (source === "---") return <Heart key={key} />;
  const counter = COUNTER.exec(source);
  if (counter) {
    const since = Date.parse(counter[1]);
    // A mistyped date falls through and shows as plain text, so it gets noticed.
    if (!Number.isNaN(since)) {
      const texts = counter[2].split("|").map((t) => t.trim().replace(/\s*\n\s*/g, " "));
      const below = texts.pop();
      return <Counter key={key} since={since} above={texts.join(" | ")} below={below} />;
    }
  }
  if (source.startsWith("# ")) {
    return (
      <h2 key={key} data-reveal="">
        {rich(source.slice(2))}
      </h2>
    );
  }
  if (source.startsWith("## ")) {
    return (
      <h3 key={key} data-reveal="">
        {rich(source.slice(3))}
      </h3>
    );
  }
  if (source.startsWith(">")) {
    return (
      <p key={key} className="close" data-reveal="">
        {rich(source.replace(/^> ?/gm, ""))}
      </p>
    );
  }
  return <Words key={key}>{source.replace(/\s*\n\s*/g, " ")}</Words>;
}

export function Letter({ text }: { text: string }) {
  const main = useRef<HTMLElement>(null);
  const waiting = useReveal();

  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, []);

  const blocks = text
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <main ref={main} className="letter" tabIndex={-1}>
      {blocks.map(block)}
      <ScrollHint show={waiting} />
    </main>
  );
}
