"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { formatRounded, spokenAmount } from "@/components/tool/currency-select";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";

import {
  ALL_AS_MONEY,
  LEAST_ANNUITY,
  MIDDLE_BAND,
  planNps,
  type Sector,
} from "./logic";

const SECTORS = [
  { value: "private", label: "Private or self-employed" },
  { value: "government", label: "Government" },
] as const;

const KEEP = { annuityRate: "6", retire: "60" };
const MOST = { max: 1e10 };

/** Writes a large amount in whole rupees. */
const money = (value: number): string => formatRounded(value, "INR");

/** Projects NPS savings to retirement and splits them into a lump sum and a pension. */
const NpsCalculator = () => {
  const [sector, setSector] = useState<Sector>("private");
  const { figure, clear } = useFigures(
    {
      age: "30",
      retire: KEEP.retire,
      monthly: "5,000",
      raise: "5",
      balance: "",
      rate: "9",
      annuityPercent: "40",
      annuityRate: KEEP.annuityRate,
    },
    KEEP,
  );
  const age = figure("age", { min: 18, max: 84, integer: true });
  const retire = figure("retire", {
    min: Math.max(sector === "government" ? 60 : 0, (age.number ?? 0) + 1),
    max: 85,
    integer: true,
  });
  const monthly = figure("monthly", MOST);
  const raise = figure("raise", { max: 30 });
  const balance = figure("balance", MOST);
  const rate = figure("rate", { max: 30 });
  const annuityPercent = figure("annuityPercent", {
    min: LEAST_ANNUITY[sector],
    max: 100,
  });
  const annuityRate = figure("annuityRate", { max: 20 });

  const ready =
    age.number !== undefined &&
    retire.number !== undefined &&
    monthly.number !== undefined &&
    rate.number !== undefined &&
    annuityPercent.number !== undefined &&
    annuityRate.number !== undefined &&
    !raise.error &&
    !balance.error;
  const answer = ready
    ? planNps({
        monthly: monthly.number ?? 0,
        raise: raise.number ?? 0,
        balance: balance.number ?? 0,
        rate: rate.number ?? 0,
        years: (retire.number ?? 0) - (age.number ?? 0),
        annuityPercent: annuityPercent.number ?? 0,
        annuityRate: annuityRate.number ?? 0,
      })
    : undefined;

  const checks: Check[] = answer
    ? [
        ...((retire.number ?? 60) < 60
          ? [
              {
                level: "advice",
                text: "Before 60 this split needs 15 years in NPS, and some schemes ask for longer. In a company's NPS it needs retirement. Otherwise 80% has to buy a pension once the savings pass ₹5 lakh.",
              } as const,
            ]
          : []),
        ...(answer.taxed > 0
          ? [
              {
                level: "advice",
                text: `${money(answer.taxed)} of the lump sum is above 60% of the savings. The law frees only 60% from tax, so expect to pay tax on it.`,
              } as const,
            ]
          : [
              {
                level: "good",
                text: "The lump sum stays within the 60% that is free of tax.",
              } as const,
            ]),
        ...(answer.balance <= ALL_AS_MONEY
          ? [
              {
                level: "advice",
                text: "With savings up to ₹8 lakh you may take all of it as money, without a pension. The law frees only 60% of it from tax.",
              } as const,
            ]
          : answer.balance <= MIDDLE_BAND
            ? [
                {
                  level: "advice",
                  text: "Between ₹8 lakh and ₹12 lakh there is a second choice: ₹6 lakh as money, and the rest paid out over at least 6 years or used for a pension.",
                } as const,
              ]
            : []),
        {
          level: "advice",
          text: "The monthly pension is taxed as income when you receive it.",
        },
      ]
    : [];
  const rows = answer
    ? [
        { label: "You pay in", value: money(answer.paid) },
        {
          label: "Savings at retirement",
          value: money(answer.balance),
          strong: true,
        },
        { label: "Lump sum", value: money(answer.lumpSum), strong: true },
        { label: "Buys the pension", value: money(answer.annuity) },
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Who you work for"
            options={SECTORS}
            value={sector}
            onChange={setSector}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Your age" {...age.props} />
            <NumberField
              label="Age when you stop"
              hint={
                sector === "government"
                  ? "From 60 up to 85"
                  : "From 60, or after 15 years in NPS. Up to 85"
              }
              {...retire.props}
            />
            <NumberField
              label="Paid in per month"
              prefix="₹"
              hint="Yours and your employer's together"
              {...monthly.props}
            />
            <NumberField
              label="Raise it every year by"
              suffix="%"
              {...raise.props}
            />
            <NumberField
              label="NPS balance today"
              prefix="₹"
              {...balance.props}
            />
            <NumberField
              label="Expected return per year"
              suffix="%"
              hint="A guess, not a promise. Try a lower one too"
              {...rate.props}
            />
            <NumberField
              label="Share that buys a pension"
              suffix="%"
              hint={`At least ${LEAST_ANNUITY[sector]}% for you`}
              {...annuityPercent.props}
            />
            <NumberField
              label="Pension rate per year"
              suffix="%"
              hint="What insurers pay on the money. Ask for quotes"
              {...annuityRate.props}
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label="Monthly pension"
              value={money(answer.pension)}
              note={
                spokenAmount(answer.lumpSum, "INR")
                  ? `Plus a lump sum: ${spokenAmount(answer.lumpSum, "INR")?.toLowerCase()}`
                  : undefined
              }
            />
            <ResultRows rows={rows} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                `Monthly pension: ${money(answer.pension)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            Fill in your age, the monthly amount and the rates
          </ResultEmpty>
        )
      }
      working={
        answer && (
          <FigureTable
            caption="Year by year"
            head={["Age", "Paid in so far", "Savings"]}
            rows={answer.rows.map((row) => [
              String((age.number ?? 0) + row.year),
              money(row.paid),
              money(row.balance),
            ])}
            note="Fees of the pension fund are not taken off. Lower the return a little to allow for them."
          />
        )
      }
    />
  );
};

export default NpsCalculator;
