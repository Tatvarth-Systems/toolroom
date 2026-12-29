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

import {
  cad,
  cadCents,
  CANADA,
  PROVINCES,
  type ProvinceCode,
} from "../_kit/canada";
import {
  calculateTakeHome,
  compareProvinces,
  healthPremium,
  takenFromNext,
  type TakeHomeInput,
} from "./logic";

const PAY_TYPES = [
  { value: "salary", label: "Salary" },
  { value: "hourly", label: "Hourly" },
] as const;

const PROVINCE_OPTIONS = Object.entries(PROVINCES).map(([value, { name }]) => ({
  value,
  label: name,
}));

const EXAMPLE = { salary: "70,000", hourly: "30", hours: "40", savings: "0" };

/** Canadian take-home pay calculator UI: pay and province in, tax, CPP, EI and the paycheque out. */
const CanadaTakeHomePayCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, { hours: "40" }, "en-CA");
  const [payType, setPayType] =
    useState<(typeof PAY_TYPES)[number]["value"]>("salary");
  const [province, setProvince] = useState<ProvinceCode>("ON");
  const [noCpp, setNoCpp] = useState(false);
  const [noEi, setNoEi] = useState(false);

  const salary = figure("salary", { max: 1e8, exclusiveMin: true });
  const hourly = figure("hourly", { max: 100_000, exclusiveMin: true });
  const hours = figure("hours", { max: 168, exclusiveMin: true });
  const savings = figure("savings", { max: 100 });

  const hourlyGross =
    hourly.number !== undefined && hours.number !== undefined
      ? hourly.number * hours.number * 52
      : undefined;
  const gross = payType === "salary" ? salary.number : hourlyGross;
  const input: TakeHomeInput | undefined =
    gross !== undefined && !savings.error
      ? {
          salary: gross,
          province,
          savingsPercent: savings.number ?? 0,
          noCpp,
          noEi,
        }
      : undefined;
  const result = input && calculateTakeHome(input);
  const answer = result && result.net >= 0 ? result : undefined;
  const place = PROVINCES[province].name;

  const lines = answer
    ? [
        { label: "Pay before deductions", value: answer.salary },
        { label: "RRSP or pension", value: -answer.savings },
        { label: "Federal tax", value: -answer.federal },
        { label: "Provincial tax", value: -answer.provincial },
        { label: "Payroll tax", value: -answer.payrollTax },
        { label: "CPP", value: -(answer.cpp + answer.cpp2) },
        { label: "EI", value: -answer.ei },
      ].filter(({ value }) => value !== 0)
    : [];

  const checks: Check[] = [];
  if (input && answer) {
    if (answer.salary > CANADA.eiLimit && !(noCpp && noEi))
      checks.push({
        level: "good",
        text: "You reach the yearly maximum for EI, CPP or both before December. After that they stop, and your last paycheques are larger. The figures here are the average over the year.",
      });
    if (answer.savings > 0) {
      const without = calculateTakeHome({ ...input, savingsPercent: 0 });
      checks.push({
        level: "good",
        text: `You put away ${cad(answer.savings)} a year, but your take-home pay falls by only ${cad(without.net - answer.net)}, because you pay less tax.`,
      });
    }
    if (province === "ON" && healthPremium(answer.taxable) > 0)
      checks.push({
        level: "advice",
        text: `Provincial tax includes the Ontario Health Premium of ${cad(healthPremium(answer.taxable))} a year.`,
      });
    if (answer.payrollTax > 0)
      checks.push({
        level: "advice",
        text: `${place} takes a 2% payroll tax from wages. It is separate from income tax.`,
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
                prefix="$"
                {...salary.props}
              />
            ) : (
              <>
                <NumberField label="Hourly pay" prefix="$" {...hourly.props} />
                <NumberField label="Hours per week" {...hours.props} />
              </>
            )}
            <SelectField
              label="Province or territory"
              value={province}
              onChange={(value) => setProvince(value as ProvinceCode)}
              options={PROVINCE_OPTIONS}
              hint="Where you work. Quebec isn't covered"
            />
            <NumberField
              label="RRSP or pension through work"
              suffix="%"
              hint="Your own share, taken from your pay"
              {...savings.props}
            />
          </div>
          <FigureActions onClear={clear}>
            <Checkbox
              label="I don't pay CPP (under 18, from 70, or opted out)"
              checked={noCpp}
              onChange={(event) => setNoCpp(event.target.checked)}
            />
            <Checkbox
              label="I don't pay EI (such as many business owners)"
              checked={noEi}
              onChange={(event) => setNoEi(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        input && answer ? (
          <>
            <ResultHero
              label={`Take-home pay every two weeks, ${CANADA.year}`}
              value={cadCents(answer.net / 26)}
              note={`${cadCents(answer.net / 12)} a month, or ${cad(answer.net)} for the year`}
            />
            <ResultRows
              rows={[
                ...lines.map(({ label, value }) => ({
                  label,
                  value: cadCents(value / 26),
                })),
                {
                  label: "Take-home pay, two weeks",
                  value: cadCents(answer.net / 26),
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
                  label: "Taken from your next $100 of pay",
                  value: cad(takenFromNext(input)),
                },
              ]}
            />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                ...lines.map(
                  ({ label, value }) => `${label}: ${cadCents(value / 26)}`,
                ),
                `Take-home pay every two weeks: ${cadCents(answer.net / 26)}`,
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
        input &&
        answer && (
          <div className="space-y-6">
            <FigureTable
              caption="Your pay by year, month and two weeks"
              head={["Line", "Year", "Month", "2 weeks"]}
              rows={[
                ...lines,
                { label: "Take-home pay", value: answer.net },
              ].map(({ label, value }) => [
                label,
                cad(value),
                cadCents(value / 12),
                cadCents(value / 26),
              ])}
              note={`An estimate for January to December ${CANADA.year}, with only the basic personal amount claimed on your TD1 forms. Payroll rounds each payday, so a pay stub can differ by a few cents.`}
            />
            <Working
              steps={[
                {
                  label: "Taxable income",
                  sum: `${cad(answer.salary)} − ${cad(answer.savings)} RRSP or pension − ${cad(answer.cppDeduction)} added CPP`,
                  result: cad(answer.taxable),
                },
                ...answer.federalBands.map(({ amount, rate, tax }) => ({
                  label: `Federal tax at ${rate}%`,
                  sum: `${cad(amount)} × ${rate}%`,
                  result: cad(tax),
                })),
                {
                  label: "Federal credits",
                  sum: `${cad(answer.credits)} × 14%`,
                  result: cad(answer.credits * 0.14),
                },
                {
                  label: "Federal tax for the year",
                  sum: "Tax − credits",
                  result: cad(answer.federal),
                },
              ]}
            />
            <FigureTable
              caption="The same pay in each province"
              head={["Province or territory", "Per month"]}
              rows={compareProvinces(input).map((item) => [
                PROVINCES[item.province].name,
                cadCents(item.net / 12),
              ])}
              note="Take-home pay only. Rent, sales tax and other costs differ too."
            />
          </div>
        )
      }
    />
  );
};

export default CanadaTakeHomePayCalculator;
