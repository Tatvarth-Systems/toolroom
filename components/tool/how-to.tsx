import { InlineText } from "./inline-text";

/** Renders the numbered "How to use" steps. */
export const HowTo = ({
  toolName,
  steps,
}: {
  toolName: string;
  steps: readonly string[];
}) => (
  <section aria-labelledby="how-to" className="space-y-4">
    <h2 id="how-to" className="scroll-mt-20 text-xl font-semibold sm:text-2xl">
      How to use the {toolName}
    </h2>
    <ol className="space-y-3">
      {steps.map((step, index) => (
        <li key={step} className="flex gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted font-mono text-xs font-semibold text-foreground">
            {index + 1}
          </span>
          <p className="pt-0.5 leading-relaxed">
            <InlineText text={step} />
          </p>
        </li>
      ))}
    </ol>
  </section>
);
