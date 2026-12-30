"use client";

import { useState } from "react";
import { CalendarCheck, Eraser } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { Working } from "@/components/tool/working";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatDay, parseDay, todayIso } from "@/lib/dates";
import {
  formatMoney,
  formatNumber,
  formatPercent,
  readNumber,
  roundTo,
} from "@/lib/money";

import {
  calculateLateInterest,
  DEFAULT_DAYS,
  FIRST_START_DAY,
  referenceRate,
  STATUTORY_MARGIN,
} from "./logic";

const TERMS = [
  { value: "agreed", label: "We agreed a date" },
  { value: "none", label: "No date agreed" },
] as const;

const RATES = [
  { value: "law", label: "Set by law" },
  { value: "contract", label: "In our contract" },
] as const;

const EXAMPLE = {
  amount: "2,400",
  dueOn: "2026-09-30",
  receivedOn: "2026-08-31",
  endOn: "2026-12-15",
  contractRate: "",
};
const BLANK: typeof EXAMPLE = {
  amount: "",
  dueOn: "",
  receivedOn: "",
  endOn: "",
  contractRate: "",
};

/** Formats pounds and pence. */
const pounds = (value: number): string =>
  formatMoney(roundTo(value), "GBP", { fixed: true });

/** Writes a day count with the right word. */
const dayCount = (days: number): string =>
  `${formatNumber(days, 0, "en-GB")} ${days === 1 ? "day" : "days"}`;

/** UK late payment calculator UI: statutory interest and the fixed sum on an overdue business invoice. */
const UkLatePaymentInterestCalculator = () => {
  const [fields, setFields] = useState(EXAMPLE);
  const [terms, setTerms] = useState<"agreed" | "none">("agreed");
  const [rateMode, setRateMode] = useState<"law" | "contract">("law");
  const [addFixedSum, setAddFixedSum] = useState(true);

  /** Returns a change handler for one field. */
  const set = (key: keyof typeof fields) => (value: string) =>
    setFields((current) => ({ ...current, [key]: value }));

  const amount = readNumber(fields.amount, { exclusiveMin: true });
  const contractRate = readNumber(fields.contractRate, { max: 100 });
  const receivedOn = parseDay(fields.receivedOn);
  const endDay = parseDay(fields.endOn);
  const dueDay =
    terms === "agreed"
      ? parseDay(fields.dueOn)
      : receivedOn && receivedOn + DEFAULT_DAYS;

  const byLaw = rateMode === "law";
  const reference = dueDay ? referenceRate(dueDay + 1) : undefined;
  const tooOld = byLaw && dueDay !== undefined && dueDay + 1 < FIRST_START_DAY;
  const rate = byLaw
    ? reference && reference.rate + STATUTORY_MARGIN
    : contractRate.value;

  const result =
    amount.value !== undefined &&
    dueDay !== undefined &&
    endDay !== undefined &&
    rate !== undefined
      ? calculateLateInterest({
          amount: amount.value,
          dueDay,
          endDay,
          rate,
          addFixedSum: byLaw && addFixedSum,
        })
      : undefined;
  const late = result !== undefined && result.daysLate > 0;

  const rows =
    result && rate !== undefined && amount.value !== undefined
      ? [
          { label: "Days late", value: formatNumber(result.daysLate) },
          { label: "Interest rate a year", value: formatPercent(rate) },
          { label: "Interest each day", value: pounds(result.perDay) },
          { label: "Interest so far", value: pounds(result.interest) },
          ...(result.fixedSum > 0
            ? [
                {
                  label: "Fixed sum for recovering the debt",
                  value: pounds(result.fixedSum),
                },
              ]
            : []),
          { label: "Unpaid invoice", value: pounds(amount.value) },
          {
            label: "Total to ask for",
            value: pounds(result.total),
            strong: true,
          },
        ]
      : [];

  const reminder =
    late && rate !== undefined && dueDay !== undefined && endDay !== undefined
      ? [
          `Our invoice for ${pounds(amount.value ?? 0)} was due on ${formatDay(dueDay)} and is now ${dayCount(result.daysLate)} late.`,
          byLaw
            ? `Under the Late Payment of Commercial Debts (Interest) Act 1998, we can charge interest at ${formatPercent(rate)} a year${result.fixedSum > 0 ? ` and a fixed sum of ${pounds(result.fixedSum)}` : ""}.`
            : `Under our contract, interest runs at ${formatPercent(rate)} a year.`,
          `As of ${formatDay(endDay)}, the total due is ${pounds(result.total)}. Interest adds ${pounds(result.perDay)} for each further day.`,
          "Please let us know when we can expect payment.",
        ].join("\n\n")
      : undefined;

  return (
    <CalculatorLayout
      inputs={
        <>
          <NumberField
            label="Unpaid invoice amount"
            prefix="£"
            value={fields.amount}
            onChange={set("amount")}
            error={amount.error}
            hint="With VAT"
          />
          <div className="space-y-1.5">
            <p className="text-sm font-medium">When was it due?</p>
            <SegmentedControl
              label="When was it due?"
              options={TERMS}
              value={terms}
              onChange={setTerms}
              className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {terms === "agreed" ? (
              <DateField
                label="Payment due on"
                value={fields.dueOn}
                onChange={set("dueOn")}
                hint="The last day to pay on time"
              />
            ) : (
              <DateField
                label="Invoice received, or work done"
                value={fields.receivedOn}
                onChange={set("receivedOn")}
                hint={`Whichever is later. Payment is due ${DEFAULT_DAYS} days after`}
              />
            )}
            <div className="space-y-1.5">
              <DateField
                label="Paid on, or work out up to"
                value={fields.endOn}
                onChange={set("endOn")}
              />
              <Button
                variant="ghost"
                size="sm"
                className="-ml-3"
                onClick={() => set("endOn")(todayIso())}
              >
                <CalendarCheck aria-hidden="true" />
                Use today
              </Button>
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Interest rate</p>
            <SegmentedControl
              label="Interest rate"
              options={RATES}
              value={rateMode}
              onChange={setRateMode}
              className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto"
            />
            {byLaw && (
              <p
                className={`text-xs leading-relaxed ${tooOld ? "text-danger" : "text-muted"}`}
              >
                {tooOld
                  ? `Our rates start on ${formatDay(FIRST_START_DAY)}. For an older debt, look up the rate and enter it under "In our contract".`
                  : reference &&
                    (reference.provisional
                      ? `This uses the Bank of England rate on ${formatDay(reference.day)}. We have ${formatPercent(reference.rate)} as the latest, so check that it hasn't changed.`
                      : `${STATUTORY_MARGIN}% plus the Bank of England rate on ${formatDay(reference.day)}, which was ${formatPercent(reference.rate)}.`)}
              </p>
            )}
          </div>
          {!byLaw && (
            <NumberField
              label="Yearly rate in the contract"
              suffix="%"
              value={fields.contractRate}
              onChange={set("contractRate")}
              error={contractRate.error}
              hint="Used in place of the rate set by law"
            />
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {byLaw && (
              <Checkbox
                label="Add the fixed sum (£40, £70 or £100)"
                checked={addFixedSum}
                onChange={(event) => setAddFixedSum(event.target.checked)}
              />
            )}
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              onClick={() => setFields(BLANK)}
            >
              <Eraser aria-hidden="true" />
              Clear figures
            </Button>
          </div>
        </>
      }
      results={
        result && rate !== undefined ? (
          <>
            <ResultHero
              label={late ? "You can claim" : "Nothing to claim"}
              value={late ? pounds(result.claim) : "Not late yet"}
              note={
                dueDay === undefined
                  ? undefined
                  : late
                    ? `On top of the invoice, ${dayCount(result.daysLate)} after it was due on ${formatDay(dueDay)}`
                    : `Payment is due by ${formatDay(dueDay)}`
              }
            />
            {late && <ResultRows rows={rows} />}
            {reminder && (
              <section
                aria-label="Message to send"
                className="space-y-3 rounded-card border border-border px-4 py-3"
              >
                <h2 className="font-sans text-sm font-semibold tracking-normal">
                  Message to send
                </h2>
                <p className="text-sm leading-relaxed whitespace-pre-line text-muted">
                  {reminder}
                </p>
                <CopyButton value={reminder} label="Copy message" />
              </section>
            )}
          </>
        ) : (
          <ResultEmpty>Fill in the amount and dates</ResultEmpty>
        )
      }
      working={
        late &&
        rate !== undefined && (
          <Working
            steps={[
              ...(byLaw && reference
                ? [
                    {
                      label: "Interest rate set by law",
                      sum: `${STATUTORY_MARGIN}% + ${formatPercent(reference.rate)}`,
                      result: formatPercent(rate),
                    },
                  ]
                : []),
              {
                label: "Interest for a year",
                sum: `${pounds(amount.value ?? 0)} × ${formatPercent(rate)}`,
                result: pounds(result.perYear),
              },
              {
                label: "Interest so far",
                sum: `${pounds(result.perYear)} ÷ 365 × ${dayCount(result.daysLate)}`,
                result: pounds(result.interest),
              },
              ...(result.fixedSum > 0
                ? [
                    {
                      label: "Interest and fixed sum",
                      sum: `${pounds(result.interest)} + ${pounds(result.fixedSum)}`,
                      result: pounds(result.claim),
                    },
                  ]
                : []),
            ]}
          />
        )
      }
    />
  );
};

export default UkLatePaymentInterestCalculator;
