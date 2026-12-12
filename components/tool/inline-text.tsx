import { Fragment } from "react";

/** Renders plain copy, turning `backticked` spans into inline code. */
export const InlineText = ({ text }: { text: string }) => (
  <>
    {text.split(/(`[^`]+`)/).map((part, index) =>
      part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
        <code
          key={index}
          className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[0.875em]"
        >
          {part.slice(1, -1)}
        </code>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    )}
  </>
);
