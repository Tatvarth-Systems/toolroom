"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { spokenAmount } from "@/components/tool/currency-select";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatRupees } from "@/lib/money";

import {
  growPpf,
  PPF_LEAST,
  PPF_MOST,
  PPF_RATE,
  PPF_YEARS,
  type Timing,
} from "./logic";

const TIMINGS = [
  { value: "april", label: "Once a year, by 5 April" },
  { value: "monthly", label: "Every month, by the 5th" },
  { value: "monthly-late", label: "Every month, after the 5th" },
  { value: "march", label: "Once a year, late in March" },
];

const LENGTHS = [
  { value: "15", label: "15 years" },
  { value: "20", label: "20 years (1 extension)" },
  { value: "25", label: "25 years (2 extensions)" },
  { value: "30", label: "30 years (3 extensions)" },
];

const KEEP = { rate: String(PPF_RATE) };

/** Grows a PPF account year by year, with the timing of deposits and extensions. */
const PpfCalculator = () => {
  const [timing, setTiming] = useState<Timing>("april");
  const [years, setYears] = useState("15");
  const [keepPaying, setKeepPaying] = useState(true);
  const { figure, clear } = useFigures(
    { yearly: "1,50,000", rate: KEEP.rate, balance: "" },
    KEEP,
  );
  const yearly = figure("yearly", { min: PPF_LEAST, max: PPF_MOST });
  const rate = figure("rate", { max: 20 });
  const balance = figure("balance", { max: 1e10 });
  const ready =
    yearly.number !== undefined && rate.number !== undefined && !balance.error;
  const length = Number(years);
  const plan = {
    yearly: yearly.number ?? 0,
    timing,
    rate: rate.number ?? 0,
    balance: balance.number ?? 0,
    years: length,
    depositYears: keepPaying ? length : PPF_YEARS,
  };
  const growth = growPpf(plan);
  const best = growPpf({ ...plan, timing: "april" });
  const lost = best.balance - growth.balance;

  const rows = [
    { label: "You pay in", value: formatRupees(growth.deposited) },
    {
      label: "Interest, free of tax",
      value: formatRupees(growth.interest),
      strong: true,
    },
  ];
  const checks: Check[] = [
    timing === "april"
      ? {
          level: "good",
          text: "Money paid in by 5 April earns interest for the whole year.",
        }
      : {
          level: "advice",
          text: `Paying the same amount once a year by 5 April would give ${formatRupees(lost)} more.`,
        },
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Deposit per year"
              prefix="₹"
              hint="From ₹500 to ₹1,50,000"
              {...yearly.props}
            />
            <SelectField
              label="When you pay"
              value={timing}
              onChange={(value) => setTiming(value as Timing)}
              options={TIMINGS}
            />
            <SelectField
              label="How long"
              value={years}
              onChange={setYears}
              options={LENGTHS}
            />
            <NumberField
              label="Interest per year"
              suffix="%"
              hint="7.1% in December 2026. Set every quarter"
              {...rate.props}
            />
            <NumberField
              label="Balance today"
              prefix="₹"
              hint="Only if the account is already running"
              {...balance.props}
            />
          </div>
          <FigureActions onClear={clear}>
            {length > PPF_YEARS && (
              <Checkbox
                label="Go on paying in after 15 years"
                checked={keepPaying}
                onChange={(event) => setKeepPaying(event.target.checked)}
              />
            )}
          </FigureActions>
        </>
      }
      results={
        ready ? (
          <>
            <ResultHero
              label={`PPF balance after ${length} years`}
              value={formatRupees(growth.balance)}
              note={spokenAmount(growth.balance, "INR")}
            />
            <ResultRows rows={rows} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                `PPF balance after ${length} years: ${formatRupees(growth.balance)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            Enter the yearly deposit and the rate to see the balance
          </ResultEmpty>
        )
      }
      working={
        ready && (
          <FigureTable
            caption="Year by year"
            head={["Year", "Paid in", "Interest", "Balance"]}
            rows={growth.rows.map((row) => [
              String(row.year),
              formatRupees(row.deposit),
              formatRupees(row.interest),
              formatRupees(row.balance),
            ])}
            note="Years are financial years from April to March. Interest is added on 31 March."
          />
        )
      }
    />
  );
};

export default PpfCalculator;
