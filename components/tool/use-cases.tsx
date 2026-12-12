import { Check } from "lucide-react";

import { InlineText } from "./inline-text";

/** Renders the "Who it's for" bullet list. */
export const UseCases = ({ items }: { items: readonly string[] }) => (
  <section aria-labelledby="use-cases" className="space-y-4">
    <h2
      id="use-cases"
      className="scroll-mt-20 text-xl font-semibold sm:text-2xl"
    >
      Common uses
    </h2>
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li
          key={item}
          className="flex gap-3 rounded-md border border-border bg-surface p-3 text-sm leading-relaxed shadow-[0_1px_0_var(--border)]"
        >
          <Check
            className="mt-0.5 size-4 shrink-0 text-success"
            aria-hidden="true"
          />
          <span>
            <InlineText text={item} />
          </span>
        </li>
      ))}
    </ul>
  </section>
);
