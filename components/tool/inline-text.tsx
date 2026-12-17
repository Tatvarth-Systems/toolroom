import { Fragment } from "react";
import Link from "next/link";

import { parseInline } from "@/lib/inline-markup";

/** Renders plain copy, turning `backticked` spans into inline code and [label](/path) into internal links. */
export const InlineText = ({ text }: { text: string }) => (
  <>
    {parseInline(text).map((segment, index) => {
      if (segment.type === "code") {
        return (
          <code
            key={index}
            className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[0.875em]"
          >
            {segment.text}
          </code>
        );
      }
      if (segment.type === "link") {
        return (
          <Link
            key={index}
            href={segment.href}
            className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
          >
            {segment.text}
          </Link>
        );
      }
      return <Fragment key={index}>{segment.text}</Fragment>;
    })}
  </>
);
