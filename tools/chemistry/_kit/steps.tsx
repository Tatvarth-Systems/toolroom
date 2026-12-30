import type { ReactNode } from "react";

/** Numbered instructions for the bench, with the visitor's own amounts in them. */
export const Steps = ({
  title = "How to make it",
  steps,
}: {
  title?: string;
  steps: readonly ReactNode[];
}) => (
  <section
    aria-label={title}
    className="rounded-card border border-border bg-surface px-4 py-3"
  >
    <h2 className="font-sans text-sm font-semibold tracking-normal">{title}</h2>
    <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
      {steps.map((step, index) => (
        <li key={index}>{step}</li>
      ))}
    </ol>
  </section>
);
