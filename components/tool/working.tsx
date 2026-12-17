export type WorkingStep = {
  label: string;
  /** The sum with the visitor's own numbers in it, e.g. "₹500 − ₹350". */
  sum: string;
  result: string;
};

/** Shows how an answer was worked out, step by step, like the paper tape of an adding machine. */
export const Working = ({ steps }: { steps: readonly WorkingStep[] }) =>
  steps.length > 0 && (
    <section
      aria-label="How this was worked out"
      className="rounded-card border border-border bg-surface"
    >
      <h3 className="border-b border-dashed border-border-strong px-4 py-2.5 font-sans text-sm font-semibold tracking-normal">
        How this was worked out
      </h3>
      <ol className="divide-y divide-dashed divide-border px-4">
        {steps.map((step) => (
          <li key={step.label} className="space-y-1 py-2.5">
            <p className="text-xs text-muted">{step.label}</p>
            <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 font-mono text-[13px]">
              <span className="break-words">{step.sum}</span>
              <span className="ml-auto font-semibold">= {step.result}</span>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
