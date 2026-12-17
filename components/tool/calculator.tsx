import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Calculator frame: inputs with the working below them, and the answer beside both. On phones the answer comes before the working. */
export const CalculatorLayout = ({
  inputs,
  results,
  working,
}: {
  inputs: ReactNode;
  results: ReactNode;
  working?: ReactNode;
}) => (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:grid-rows-[auto_1fr] lg:gap-x-8">
    <div className="space-y-5">{inputs}</div>
    <div className="space-y-5 lg:row-span-2">{results}</div>
    {working && <div className="lg:col-start-1 lg:row-start-2">{working}</div>}
  </div>
);

const heroTones = {
  default: "text-foreground",
  good: "text-success",
  bad: "text-danger",
} as const;

/** The calculator's one headline answer, announced to screen readers when it changes. */
export const ResultHero = ({
  label,
  value,
  note,
  tone = "default",
}: {
  label: string;
  value: string;
  note?: ReactNode;
  tone?: keyof typeof heroTones;
}) => (
  <div
    role="status"
    className="rounded-card border border-border-strong bg-surface-muted px-5 py-4"
  >
    <p className="text-sm text-muted">{label}</p>
    <p
      className={cn(
        "mt-1 font-sans text-4xl font-semibold tracking-tight break-words",
        heroTones[tone],
      )}
    >
      {value}
    </p>
    {note && <p className="mt-1.5 text-sm leading-relaxed">{note}</p>}
  </div>
);

export type ResultRow = { label: ReactNode; value: string; strong?: boolean };

/** A compact list of supporting figures under the headline answer. */
export const ResultRows = ({ rows }: { rows: readonly ResultRow[] }) => (
  <dl className="divide-y divide-border text-sm">
    {rows.map((row, index) => (
      <div
        key={index}
        className={cn(
          "flex items-baseline justify-between gap-4 py-2",
          row.strong && "font-semibold",
        )}
      >
        <dt className={cn(!row.strong && "text-muted")}>{row.label}</dt>
        <dd className="text-right tabular-nums">{row.value}</dd>
      </div>
    ))}
  </dl>
);

/** Shown in place of results while inputs are blank or invalid. */
export const ResultEmpty = ({ children }: { children: ReactNode }) => (
  <div
    role="status"
    className="rounded-card border border-dashed border-border-strong bg-pegboard px-5 py-8 text-center text-sm text-muted"
  >
    <span className="bg-surface px-1.5 py-0.5">{children}</span>
  </div>
);
