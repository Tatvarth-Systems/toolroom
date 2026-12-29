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
import { Working } from "@/components/tool/working";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatPercent } from "@/lib/money";

import { PAYROLL, pence, pounds, type Region } from "../_kit/uk";
import {
  calculateTakeHome,
  LOAN_THRESHOLDS,
  type LoanPlan,
  type PensionMethod,
} from "./logic";

const PAY_TYPES = [
  { value: "salary", label: "Salary" },
  { value: "hourly", label: "Hourly" },
] as const;

const REGIONS: readonly { value: Region; label: string }[] = [
  { value: "england", label: "England or Northern Ireland" },
  { value: "scotland", label: "Scotland" },
  { value: "wales", label: "Wales" },
];

const LOANS: readonly { value: LoanPlan | "none"; label: string }[] = [
  { value: "none", label: "No student loan" },
  { value: "plan1", label: "Plan 1" },
  { value: "plan2", label: "Plan 2" },
  { value: "plan4", label: "Plan 4 (Scotland)" },
  { value: "plan5", label: "Plan 5" },
];

const PENSION_METHODS: readonly { value: PensionMethod; label: string }[] = [
  { value: "beforeTax", label: "Before tax (net pay arrangement)" },
  { value: "relief", label: "After tax (relief at source)" },
  { value: "sacrifice", label: "Salary sacrifice" },
];

const EXAMPLE = { salary: "35,000", hourly: "15", hours: "37.5", pension: "5" };

/** UK take-home pay calculator UI: pay for a year in, each deduction and the money left out. */
const UkTakeHomePayCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, { hours: "37.5" }, "en-GB");
  const [payType, setPayType] =
    useState<(typeof PAY_TYPES)[number]["value"]>("salary");
  const [region, setRegion] = useState<Region>("england");
  const [loan, setLoan] = useState<LoanPlan | "none">("none");
  const [postgraduate, setPostgraduate] = useState(false);
  const [overPensionAge, setOverPensionAge] = useState(false);
  const [pensionMethod, setPensionMethod] =
    useState<PensionMethod>("beforeTax");

  const salary = figure("salary", { max: 1e8, exclusiveMin: true });
  const hourly = figure("hourly", { max: 100_000, exclusiveMin: true });
  const hours = figure("hours", { max: 168, exclusiveMin: true });
  const pension = figure("pension", { max: 100 });

  const weeklyPay =
    hourly.number !== undefined && hours.number !== undefined
      ? hourly.number * hours.number
      : undefined;
  const gross =
    payType === "salary"
      ? salary.number
      : weeklyPay === undefined
        ? undefined
        : weeklyPay * 52;
  const result =
    gross !== undefined && !pension.error
      ? calculateTakeHome({
          salary: gross,
          region,
          pensionPercent: pension.number ?? 0,
          pensionMethod,
          loan: loan === "none" ? undefined : loan,
          postgraduate,
          overPensionAge,
        })
      : undefined;
  const answer = result && result.net >= 0 ? result : undefined;

  const lines = answer
    ? [
        { label: "Pay before deductions", value: answer.salary },
        { label: "Pension", value: -answer.pension },
        {
          label: region === "scotland" ? "Scottish Income Tax" : "Income Tax",
          value: -answer.tax,
        },
        { label: "National Insurance", value: -answer.insurance },
        { label: "Student loan", value: -answer.loan },
      ].filter(({ value }) => value !== 0)
    : [];

  const checks: Check[] = [];
  if (answer) {
    if (answer.allowance < PAYROLL.personalAllowance)
      checks.push({
        level: "advice",
        text:
          answer.allowance > 0
            ? `Above £100,000 your Personal Allowance shrinks. Yours is ${pounds(answer.allowance)} instead of £12,570, so extra pay is taxed much more heavily up to £125,140.`
            : "Above £125,140 there is no Personal Allowance, so all of your pay is taxed.",
      });
    const topRate = answer.bands.at(-1)?.rate ?? 0;
    if (answer.relief > 0)
      checks.push({
        level: "good",
        text: `Your pension provider claims ${pounds(answer.relief)} of tax relief and adds it to your pension.`,
      });
    if (answer.relief > 0 && topRate > 20)
      checks.push({
        level: "advice",
        text: `Part of your pay is taxed at ${topRate}%. With relief at source you may have to claim the tax relief above 20% from HMRC yourself. It isn't counted here.`,
      });
    if (
      payType === "hourly" &&
      hourly.number !== undefined &&
      hourly.number < PAYROLL.minimumWage
    )
      checks.push({
        level: "advice",
        text: `The minimum wage is £${PAYROLL.minimumWage} an hour from age 21. Lower rates apply to younger workers and apprentices.`,
      });
  }

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="How you are paid"
            options={PAY_TYPES}
            value={payType}
            onChange={setPayType}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {payType === "salary" ? (
              <NumberField
                label="Salary per year"
                prefix="£"
                {...salary.props}
              />
            ) : (
              <>
                <NumberField label="Hourly pay" prefix="£" {...hourly.props} />
                <NumberField label="Hours per week" {...hours.props} />
              </>
            )}
            <SelectField
              label="Where you live"
              value={region}
              onChange={(value) => setRegion(value as Region)}
              options={REGIONS}
            />
            <NumberField
              label="Your pension contribution"
              suffix="%"
              hint="Share of your whole pay"
              {...pension.props}
            />
            <SelectField
              label="How the pension is taken"
              value={pensionMethod}
              onChange={(value) => setPensionMethod(value as PensionMethod)}
              options={PENSION_METHODS}
              hint="Your payslip or HR can tell you"
            />
            <SelectField
              label="Student loan"
              value={loan}
              onChange={(value) => setLoan(value as LoanPlan | "none")}
              options={LOANS}
              hint="With two plans, pick the one with the lower threshold"
            />
          </div>
          <FigureActions onClear={clear}>
            <Checkbox
              label="I also repay a Postgraduate Loan"
              checked={postgraduate}
              onChange={(event) => setPostgraduate(event.target.checked)}
            />
            <Checkbox
              label="I am over State Pension age"
              checked={overPensionAge}
              onChange={(event) => setOverPensionAge(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label={`Take-home pay, tax year ${PAYROLL.year}`}
              value={pence(answer.net / 12)}
              note={`Per month, or ${pounds(answer.net)} for the year`}
            />
            <ResultRows
              rows={[
                ...lines.map(({ label, value }) => ({
                  label,
                  value: pence(value / 12),
                })),
                {
                  label: "Take-home pay per month",
                  value: pence(answer.net / 12),
                  strong: true,
                },
              ]}
            />
            <ResultRows
              rows={[
                {
                  label: "You keep",
                  value: formatPercent((answer.net / answer.salary) * 100, 1),
                },
                {
                  label: "Taken from your next £100 of pay",
                  value: pounds(answer.onNext),
                },
              ]}
            />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                ...lines.map(
                  ({ label, value }) => `${label}: ${pence(value / 12)}`,
                ),
                `Take-home pay per month: ${pence(answer.net / 12)}`,
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {result
              ? "The deductions are larger than the pay"
              : "Enter your pay to see what you take home"}
          </ResultEmpty>
        )
      }
      working={
        answer && (
          <div className="space-y-6">
            <Working
              steps={[
                {
                  label: "Taxable pay for the year",
                  sum: `${pounds(answer.taxable + Math.min(answer.allowance, answer.salary))} − ${pounds(answer.allowance)} Personal Allowance`,
                  result: pounds(answer.taxable),
                },
                ...answer.bands.map(({ name, amount, rate, tax }) => ({
                  label: name,
                  sum: `${pounds(amount)} × ${rate}%`,
                  result: pounds(tax),
                })),
              ]}
            />
            <FigureTable
              caption="Your pay by year, month and week"
              head={["Line", "Year", "Month", "Week"]}
              rows={[
                ...lines,
                { label: "Take-home pay", value: answer.net },
              ].map(({ label, value }) => [
                label,
                pounds(value),
                pence(value / 12),
                pence(value / 52),
              ])}
              note={`An estimate for 6 April 2026 to 5 April 2027 with a standard tax code (1257L)${loan === "none" ? "" : `. Student loan threshold: ${pounds(LOAN_THRESHOLDS[loan])} a year`}. Payroll rounds each payday, so a payslip can differ by a few pence.`}
            />
          </div>
        )
      }
    />
  );
};

export default UkTakeHomePayCalculator;
