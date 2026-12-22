"use client";

import { useState } from "react";
import { Dices } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { useFigures } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/money";

import {
  drawNumbers,
  drawProblem,
  FURTHEST,
  MOST_NUMBERS,
  rangeSize,
} from "./logic";

const ORDERS = [
  { value: "drawn", label: "As drawn" },
  { value: "sorted", label: "Low to high" },
] as const;

/** How many earlier draws stay on screen. */
const KEPT = 5;

type Result = { numbers: number[]; range: string };

/** Puts numbers in the order asked for. */
const arrange = (numbers: readonly number[], sorted: boolean): number[] =>
  sorted ? numbers.toSorted((a, b) => a - b) : [...numbers];

/** Random number generator: one number or many, with or without repeats. */
const RandomNumberGenerator = () => {
  const { figure } = useFigures({ from: "1", to: "100", count: "1" });
  const [unique, setUnique] = useState(true);
  const [order, setOrder] = useState<(typeof ORDERS)[number]["value"]>("drawn");
  const [results, setResults] = useState<Result[]>([]);

  const bounds = { min: -FURTHEST, max: FURTHEST, integer: true };
  const from = figure("from", bounds);
  const to = figure("to", bounds);
  const count = figure("count", { min: 1, max: MOST_NUMBERS, integer: true });
  const draw = from.number !== undefined &&
    to.number !== undefined &&
    count.number !== undefined && {
      from: from.number,
      to: to.number,
      count: count.number,
      unique,
    };
  const problem = draw ? drawProblem(draw) : undefined;
  const [latest, ...earlier] = results;
  const sorted = order === "sorted";
  const shown = latest && arrange(latest.numbers, sorted);

  /** Makes a new draw and keeps the last few under it. */
  const generate = () => {
    if (!draw || problem) return;
    const range = `${formatNumber(Math.min(draw.from, draw.to))} to ${formatNumber(Math.max(draw.from, draw.to))}`;
    setResults((current) => [
      { numbers: drawNumbers(draw), range },
      ...current.slice(0, KEPT),
    ]);
  };

  return (
    <CalculatorLayout
      inputs={
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            generate();
          }}
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <NumberField label="From" allowNegative {...from.props} />
            <NumberField label="To" allowNegative {...to.props} />
            <NumberField
              label="How many"
              className="col-span-2 sm:col-span-1"
              {...count.props}
            />
          </div>
          <Checkbox
            label="No repeats"
            checked={unique}
            onChange={(event) => setUnique(event.target.checked)}
          />
          {problem && (
            <p role="alert" className="text-sm text-danger">
              {problem}
            </p>
          )}
          <Button type="submit" size="lg" disabled={!draw || Boolean(problem)}>
            <Dices aria-hidden="true" />
            Generate
          </Button>
          {draw && (
            <p className="text-xs text-muted">
              {formatNumber(rangeSize(draw.from, draw.to))} possible numbers,
              both ends included. Each has the same chance.
            </p>
          )}
        </form>
      }
      results={
        latest ? (
          <>
            {latest.numbers.length === 1 ? (
              <ResultHero
                label="Your number"
                value={formatNumber(latest.numbers[0])}
                note={`From ${latest.range}`}
              />
            ) : (
              <div
                role="status"
                className="rounded-card border border-border-strong bg-surface-muted px-5 py-4"
              >
                <p className="text-sm text-muted">
                  {formatNumber(latest.numbers.length)} numbers from{" "}
                  {latest.range}
                </p>
                <ul className="mt-3 flex max-h-80 flex-wrap gap-2 overflow-y-auto">
                  {shown.map((value, index) => (
                    <li
                      key={index}
                      className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-base font-semibold tabular-nums"
                    >
                      {formatNumber(value)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <CopyButton value={shown.join(", ")} />
              {latest.numbers.length > 1 && (
                <SegmentedControl
                  label="Order"
                  options={ORDERS}
                  value={order}
                  onChange={setOrder}
                />
              )}
            </div>
            {earlier.length > 0 && (
              <section aria-label="Earlier draws">
                <h2 className="font-sans text-sm font-semibold tracking-normal">
                  Earlier draws
                </h2>
                <ResultRows
                  rows={earlier.map(({ numbers, range }) => ({
                    label: range,
                    value:
                      arrange(numbers.slice(0, 5), sorted)
                        .map((value) => formatNumber(value))
                        .join(", ") + (numbers.length > 5 ? " …" : ""),
                  }))}
                />
              </section>
            )}
          </>
        ) : (
          <ResultEmpty>Press Generate to draw a number</ResultEmpty>
        )
      }
    />
  );
};

export default RandomNumberGenerator;
