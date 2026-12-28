"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, formatRupees } from "@/lib/money";

import { TAX_YEAR, type AgeBand } from "../_kit/income-tax";
import { breakEven, underRegime, type RegimeResult } from "./logic";

const AGES = [
  { value: "below-60", label: "Below 60" },
  { value: "60-to-79", label: "60 to 79" },
  { value: "80-plus", label: "80 or older" },
];

const NAMES = { new: "New regime", old: "Old regime" } as const;
const MOST = { max: 1e11 };

/** Writes a slab's range in lakhs. */
const slabName = (from: number, upTo: number): string => {
  const lakh = (value: number) => `₹${formatNumber(value / 100_000)} lakh`;
  if (from === 0) return `Up to ${lakh(upTo)}`;
  return upTo === Infinity
    ? `Above ${lakh(from)}`
    : `${lakh(from)} to ${lakh(upTo)}`;
};

/** Lists how a regime gets from the income to the tax. */
const billRows = ({ gross, deductions, bill }: RegimeResult): string[][] => [
  ["Salary and other income", "", formatRupees(gross)],
  ...deductions.map(({ label, amount }) => [
    `Less: ${label}`,
    "",
    formatRupees(-amount),
  ]),
  ["Taxable income", "", formatRupees(bill.income)],
  ...bill.slabs.map(({ from, upTo, rate, tax }) => [
    slabName(from, upTo),
    `${rate}%`,
    formatRupees(tax),
  ]),
  ...(bill.rebate > 0
    ? [["Less: rebate (section 156)", "", formatRupees(-bill.rebate)]]
    : []),
  ...(bill.surcharge > 0
    ? [["Surcharge", "", formatRupees(bill.surcharge)]]
    : []),
  ["Health and education cess", "4%", formatRupees(bill.cess)],
  ["Tax for the year", "", formatRupees(bill.total)],
];

/** Compares a year's income tax under the new and the old regime. */
const IncomeTaxCalculator = () => {
  const [age, setAge] = useState<AgeBand>("below-60");
  const { figure, clear } = useFigures({
    salary: "15,00,000",
    otherIncome: "20,000",
    hra: "1,20,000",
    savings: "1,50,000",
    health: "25,000",
    ownNps: "",
    homeLoan: "",
    professionTax: "2,500",
    others: "",
    employerNps: "",
    basic: "",
  });
  const salary = figure("salary", MOST);
  const otherIncome = figure("otherIncome", MOST);
  const hra = figure("hra", MOST);
  const savings = figure("savings", MOST);
  const health = figure("health", MOST);
  const ownNps = figure("ownNps", MOST);
  const homeLoan = figure("homeLoan", MOST);
  const professionTax = figure("professionTax", MOST);
  const others = figure("others", MOST);
  const employerNps = figure("employerNps", MOST);
  const basic = figure("basic", MOST);

  const wrong = [
    salary,
    otherIncome,
    hra,
    savings,
    health,
    ownNps,
    homeLoan,
    professionTax,
    others,
    employerNps,
    basic,
  ].some(({ error }) => error);
  const ready =
    !wrong && (salary.number !== undefined || otherIncome.number !== undefined);
  const input = {
    age,
    salary: salary.number ?? 0,
    otherIncome: otherIncome.number ?? 0,
    hra: hra.number ?? 0,
    savings: savings.number ?? 0,
    health: health.number ?? 0,
    ownNps: ownNps.number ?? 0,
    homeLoan: homeLoan.number ?? 0,
    professionTax: professionTax.number ?? 0,
    others: others.number ?? 0,
    employerNps: employerNps.number ?? 0,
    basic: basic.number ?? 0,
  };
  const results = {
    new: underRegime(input, "new"),
    old: underRegime(input, "old"),
  };
  const [newTax, oldTax] = [results.new.bill.total, results.old.bill.total];
  const better = oldTax < newTax ? "old" : "new";
  const gap = Math.abs(newTax - oldTax);
  const needed = breakEven(input);
  const claimed = results.old.deductions
    .filter(({ label }) => label !== "Standard deduction")
    .reduce((sum, { amount }) => sum + amount, 0);

  const cuts: Check[] = results.old.deductions.flatMap(
    ({ label, amount, asked }): Check[] =>
      asked
        ? [
            {
              level: "advice",
              text: `${label}: the old regime counts ${formatRupees(amount)} of your ${formatRupees(asked)}.`,
            },
          ]
        : [],
  );
  const checks: Check[] = [
    needed === undefined
      ? {
          level: "good",
          text: "The new regime already costs nothing, so no deduction can beat it.",
        }
      : needed === 0
        ? {
            level: "advice",
            text: "At this income the old regime is no dearer even without deductions.",
          }
        : {
            level: claimed >= needed ? "good" : "advice",
            text: `The old regime needs about ${formatRupees(needed)} of deductions besides the standard one to match the new. You have ${formatRupees(claimed)}.`,
          },
    ...(input.employerNps > 0 && !input.basic
      ? [
          {
            level: "missing",
            text: "Add your yearly basic pay, because the limit for the employer's NPS share is a part of it.",
          } as const,
        ]
      : []),
    ...cuts,
  ];

  const summary = (["new", "old"] as const).map((regime) => ({
    label: `Tax in the ${NAMES[regime].toLowerCase()}`,
    value: formatRupees(results[regime].bill.total),
    strong: regime === better,
  }));

  return (
    <CalculatorLayout
      inputs={
        <>
          <p className="text-sm text-muted">
            Tax year {TAX_YEAR}, for income from 1 April 2026 to 31 March 2027.
            Amounts are for the whole year.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Salary before deductions"
              prefix="₹"
              hint="Without your employer's PF share"
              {...salary.props}
            />
            <NumberField
              label="Other income"
              prefix="₹"
              hint="Interest, rent after its own deductions"
              {...otherIncome.props}
            />
            <SelectField
              label="Your age"
              value={age}
              onChange={(value) => setAge(value as AgeBand)}
              options={AGES}
            />
          </div>
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold">
              Deductions that count only in the old regime
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="HRA exemption"
                prefix="₹"
                hint="The tax-free part, not the whole allowance"
                {...hra.props}
              />
              <NumberField
                label="PF, PPF, ELSS, life insurance"
                prefix="₹"
                hint="Section 123, earlier 80C. Up to ₹1.5 lakh"
                {...savings.props}
              />
              <NumberField
                label="Health insurance"
                prefix="₹"
                hint="₹25,000 for family and ₹25,000 for parents; ₹50,000 each for senior citizens"
                {...health.props}
              />
              <NumberField
                label="Your own NPS payment"
                prefix="₹"
                hint="Beyond the ₹1.5 lakh. Up to ₹50,000"
                {...ownNps.props}
              />
              <NumberField
                label="Home loan interest"
                prefix="₹"
                hint="Home you live in. Up to ₹2 lakh"
                {...homeLoan.props}
              />
              <NumberField
                label="Profession tax"
                prefix="₹"
                {...professionTax.props}
              />
              <NumberField
                label="Other deductions"
                prefix="₹"
                hint="Education loan interest, donations, savings interest"
                {...others.props}
              />
            </div>
          </fieldset>
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold">
              Counts in both regimes
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Employer's NPS share"
                prefix="₹"
                hint="Only if it is inside the salary above"
                {...employerNps.props}
              />
              <NumberField
                label="Basic pay and DA"
                prefix="₹"
                hint="Needed only for the NPS limit"
                {...basic.props}
              />
            </div>
          </fieldset>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        ready ? (
          <>
            <ResultHero
              label={gap === 0 ? "Both regimes cost the same" : "Pay less with"}
              value={gap === 0 ? formatRupees(newTax) : NAMES[better]}
              note={
                gap === 0
                  ? "The new regime applies unless you choose the old one."
                  : `It saves ${formatRupees(gap)} this year, about ${formatRupees(Math.round(gap / 12))} a month.`
              }
              tone="good"
            />
            <ResultRows
              rows={[
                ...summary,
                {
                  label: `Average a month, ${NAMES[better].toLowerCase()}`,
                  value: formatRupees(
                    Math.round(results[better].bill.total / 12),
                  ),
                },
              ]}
            />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={(["new", "old"] as const)
                .map((regime) =>
                  [
                    `${NAMES[regime]}, tax year ${TAX_YEAR}`,
                    ...billRows(results[regime]).map((row) =>
                      row.filter(Boolean).join("\t"),
                    ),
                  ].join("\n"),
                )
                .join("\n\n")}
              label="Copy both workings"
            />
          </>
        ) : (
          <ResultEmpty>
            {wrong
              ? "Correct the marked figures to see your tax"
              : "Enter your salary to see your tax"}
          </ResultEmpty>
        )
      }
      working={
        ready && (
          <div className="space-y-6">
            {(["new", "old"] as const).map((regime) => (
              <FigureTable
                key={regime}
                caption={`${NAMES[regime]}, step by step`}
                head={["Step", "Rate", "Amount"]}
                rows={billRows(results[regime])}
              />
            ))}
          </div>
        )
      }
    />
  );
};

export default IncomeTaxCalculator;
