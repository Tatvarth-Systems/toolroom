"use client";

import { useId, useState } from "react";
import { Eraser, Sparkles } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import { FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { Textarea } from "@/components/ui/textarea";
import { formatDay, parseDay } from "@/lib/dates";
import { formatPercent, readNumber } from "@/lib/money";

import { findXirr, readFlows, type Flow } from "./logic";

const SAMPLE = `05/01/2024  10,000
05/04/2024  10,000
05/07/2024  10,000
05/10/2024  10,000
06/01/2025  15,000
15/03/2025  -8,000
05/07/2025  15,000
05/01/2026  15,000`;
const SAMPLE_VALUE = "92,500";
const SAMPLE_DAY = "2026-12-28";
const SHOWN_PROBLEMS = 3;

/** Finds the yearly return of an investment with payments on any dates. */
const XirrCalculator = () => {
  const { currency, setCurrency, symbol, money } = useCurrency();
  const id = useId();
  const [text, setText] = useState(SAMPLE);
  const [minusIsPaidIn, setMinusIsPaidIn] = useState(false);
  const [value, setValue] = useState(SAMPLE_VALUE);
  const [day, setDay] = useState(SAMPLE_DAY);

  const { flows, problems } = readFlows(text, minusIsPaidIn);
  const worth = readNumber(value, { max: 1e13 });
  const today = parseDay(day);
  const last = Math.max(...flows.map((flow) => flow.day));
  const early =
    today !== undefined && flows.length > 0 && today < last
      ? "Some payments are after this day"
      : undefined;
  const all: Flow[] = [
    ...flows,
    ...(worth.value && today !== undefined
      ? [{ day: today, amount: -worth.value }]
      : []),
  ];
  const usable =
    !worth.error && !early && !(worth.value && today === undefined);
  const answer = usable && all.length > 1 ? findXirr(all) : undefined;
  const rate = answer && "rate" in answer ? answer.rate : undefined;

  const paidIn = flows.reduce(
    (sum, { amount }) => sum + Math.max(0, amount),
    0,
  );
  const cameBack = flows.reduce(
    (sum, { amount }) => sum + Math.max(0, -amount),
    0,
  );
  const gain = cameBack + (worth.value ?? 0) - paidIn;
  const span = all.length
    ? Math.max(...all.map((flow) => flow.day)) -
      Math.min(...all.map((flow) => flow.day))
    : 0;

  const checks: Check[] = [
    ...(span < 365
      ? [
          {
            level: "advice",
            text: "This covers less than a year. A yearly rate from a short time looks extreme, so go by the gain instead.",
          } as const,
        ]
      : []),
    ...(answer && "hasOther" in answer && answer.hasOther
      ? [
          {
            level: "advice",
            text: "Money went in and out by turns. Another rate fits this list as well. This is the one nearest to zero.",
          } as const,
        ]
      : []),
  ];
  const rows = [
    { label: "Paid in", value: money(paidIn) },
    ...(cameBack
      ? [{ label: "Came back so far", value: money(cameBack) }]
      : []),
    ...(worth.value ? [{ label: "Worth now", value: money(worth.value) }] : []),
    { label: gain < 0 ? "Loss" : "Gain", value: money(gain), strong: true },
    ...(paidIn
      ? [
          {
            label: "Gain on the money paid in",
            value: formatPercent((gain / paidIn) * 100, 1),
          },
        ]
      : []),
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <Field
            id={id}
            label="Your payments, one on each line"
            hint="A date and an amount. Put a minus before money you took out. You can paste two columns from Excel."
            error={
              problems.length
                ? `Couldn't read ${problems
                    .slice(0, SHOWN_PROBLEMS)
                    .map(({ line }) => `line ${line}`)
                    .join(
                      ", ",
                    )}${problems.length > SHOWN_PROBLEMS ? ` and ${problems.length - SHOWN_PROBLEMS} more` : ""}. Write them like 05/04/2024 10,000.`
                : undefined
            }
          >
            <Textarea
              id={id}
              value={text}
              onChange={(event) => setText(event.target.value)}
              aria-invalid={problems.length > 0}
              aria-describedby={`${id}-message`}
              spellCheck={false}
              className="min-h-56 font-mono text-sm"
            />
          </Field>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Checkbox
              label="Minus means money I paid in, as in Excel"
              checked={minusIsPaidIn}
              onChange={(event) => setMinusIsPaidIn(event.target.checked)}
            />
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setText(SAMPLE);
                  setValue(SAMPLE_VALUE);
                  setDay(SAMPLE_DAY);
                  setMinusIsPaidIn(false);
                }}
              >
                <Sparkles aria-hidden="true" />
                Sample
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setText("");
                  setValue("");
                }}
              >
                <Eraser aria-hidden="true" />
                Clear
              </Button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="What it is worth"
              prefix={symbol}
              hint="Leave blank if you sold everything"
              value={value}
              error={worth.error}
              onChange={setValue}
            />
            <DateField
              label="On this day"
              value={day}
              onChange={setDay}
              error={early}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
        </>
      }
      results={
        rate !== undefined ? (
          <>
            <ResultHero
              label="Return per year (XIRR)"
              value={formatPercent(rate * 100)}
              tone={rate < 0 ? "bad" : "good"}
              note={`Over ${(span / 365).toFixed(1)} years and ${flows.length} payment${flows.length === 1 ? "" : "s"}.`}
            />
            <ResultRows rows={rows} />
            {checks.length > 0 && (
              <CheckList title="Good to know" checks={checks} />
            )}
            <CopyButton
              value={[
                `XIRR: ${formatPercent(rate * 100)}`,
                ...rows.map((row) => `${row.label}: ${row.value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {answer && "error" in answer
              ? answer.error
              : "Enter at least one payment and what the investment is worth"}
          </ResultEmpty>
        )
      }
      working={
        flows.length > 0 && (
          <FigureTable
            caption="How your list was read"
            head={["Date", "Paid in", "Came back"]}
            rows={flows
              .toSorted((a, b) => a.day - b.day)
              .map(({ day: when, amount }) => [
                formatDay(when),
                amount > 0 ? money(amount) : "",
                amount < 0 ? money(-amount) : "",
              ])}
            note="Dates are read as day, month, year."
          />
        )
      }
    />
  );
};

export default XirrCalculator;
