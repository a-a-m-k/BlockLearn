import type { ReactNode } from "react";

/** Renders chapter copy with `**bold**` emphasis, `` `code` `` values, and `[label](url)` links. */
export function richText(text: string): ReactNode {
  return text
    .split(/(\[[^\]]+\]\([^)]+\)|\*\*.+?\*\*|`.+?`)/g)
    .map((part, index) => {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
      if (linkMatch) {
        const [, rawLabel, href] = linkMatch;
        const label = rawLabel.replace(/^\*\*(.+)\*\*$/, "$1");
        const external = /^https?:\/\//.test(href);
        return (
          <a
            key={index}
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="rounded-xs font-semibold text-brand-text underline underline-offset-3 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {label}
            {external ? (
              <span className="sr-only"> (opens in a new tab)</span>
            ) : null}
          </a>
        );
      }

      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={index} className="font-semibold text-foreground">
            {part.slice(2, -2)}
          </strong>
        );
      }

      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return (
          <code
            key={index}
            className="wrap-anywhere font-mono text-[0.92em] text-brand-text"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      return part;
    });
}
