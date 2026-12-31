import { useEffect, useRef, type ReactNode } from "react";
import { Star, Words, useReveal } from "./motion";

/**
 * Turns one block of LETTER.md into an element. Blocks are separated by blank lines:
 * "# " title, "## " heading, "> " closing lines, "---" star, anything else a paragraph.
 */
function block(source: string, key: number): ReactNode {
  if (source === "---") return <Star key={key} reveal />;
  if (source.startsWith("# ")) {
    return (
      <h2 key={key} data-reveal="">
        {source.slice(2)}
      </h2>
    );
  }
  if (source.startsWith("## ")) {
    return (
      <h3 key={key} data-reveal="">
        {source.slice(3)}
      </h3>
    );
  }
  if (source.startsWith(">")) {
    return (
      <p key={key} className="close" data-reveal="">
        {source.replace(/^> ?/gm, "")}
      </p>
    );
  }
  return <Words key={key}>{source.replace(/\s*\n\s*/g, " ")}</Words>;
}

export function Letter({ text }: { text: string }) {
  const main = useRef<HTMLElement>(null);
  useReveal();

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
    </main>
  );
}
