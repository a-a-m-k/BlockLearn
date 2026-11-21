import type { ReactNode } from "react";

/** Renders chapter copy with `**bold**` emphasis and `` `code` `` values. */
export function richText(text: string): ReactNode {
  return text.split(/(\*\*.+?\*\*|`.+?`)/g).map((part, index) => {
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
