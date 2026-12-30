"use client";

import { useState, type ReactNode } from "react";
import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { readNumber, type NumberRules } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * Keeps a calculator's typed figures. `figure(key, rules)` gives the number read from a field along
 * with the props its NumberField needs; `clear` swaps the example for blank fields. Only what was
 * typed is kept, so the other fields follow when the example changes to suit the visitor's region.
 */
export const useFigures = <K extends string>(
  example: Readonly<Record<K, string>>,
  /** Values to keep when cleared, such as a usual number of working days. */
  keep: Partial<Record<K, string>> = {},
  /** Digit grouping for limits in error messages, for tools made for one country. */
  locale?: string,
) => {
  const [typed, setTyped] = useState<Partial<Record<K, string>>>({});

  /** Reads one field and prepares the props for its input. */
  const figure = (key: K, rules?: NumberRules) => {
    const value = typed[key] ?? example[key];
    const { value: number, error } = readNumber(value, { locale, ...rules });
    return {
      number,
      error,
      props: {
        value,
        error,
        onChange: (next: string) =>
          setTyped((current) => ({ ...current, [key]: next })),
      },
    };
  };

  /** Empties every field except the ones worth keeping. */
  const clear = () =>
    setTyped(
      Object.fromEntries(
        Object.keys(example).map((key) => [key, keep[key as K] ?? ""]),
      ) as Record<K, string>,
    );

  return { figure, clear };
};

/** The row under a calculator's inputs: options on the left, a button to clear the example on the right. */
export const FigureActions = ({
  onClear,
  children,
}: {
  onClear: () => void;
  children?: ReactNode;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div className="flex flex-col gap-2">{children}</div>
    <Button variant="ghost" size="sm" onClick={onClear}>
      <Eraser aria-hidden="true" />
      Clear figures
    </Button>
  </div>
);

/** A scrollable table of results; the first column is text and the rest are figures. */
export const FigureTable = ({
  caption,
  head,
  rows,
  note,
  wrapColumn,
}: {
  caption: string;
  head: readonly string[];
  rows: readonly (readonly string[])[];
  note?: ReactNode;
  /** Index of a column of sentences, set left and wrapped so that phones show it whole. */
  wrapColumn?: number;
}) => (
  <section
    aria-label={caption}
    className="rounded-card border border-border bg-surface"
  >
    <h2 className="border-b border-dashed border-border-strong px-4 py-2.5 font-sans text-sm font-semibold tracking-normal">
      {caption}
    </h2>
    <div
      role="region"
      aria-label={`${caption}, table`}
      tabIndex={0}
      className="max-h-96 overflow-auto"
    >
      <table className="w-full text-right font-mono text-[13px] whitespace-nowrap tabular-nums">
        <thead className="sticky top-0 bg-surface text-xs text-muted">
          <tr>
            {head.map((cell, index) => (
              <th
                key={cell}
                scope="col"
                className={cn(
                  "px-4 py-2 font-medium first:text-left",
                  index === wrapColumn && "text-left",
                )}
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-dashed divide-border">
          {rows.map((row, line) => (
            <tr key={line}>
              {row.map((cell, index) => (
                <td
                  key={index}
                  className={cn(
                    "px-4 py-1.5 first:text-left",
                    index === wrapColumn &&
                      "min-w-44 text-left whitespace-normal",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {note && (
      <p className="border-t border-dashed border-border-strong px-4 py-2.5 text-xs leading-relaxed text-muted">
        {note}
      </p>
    )}
  </section>
);
