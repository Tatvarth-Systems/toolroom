"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { pence, pounds } from "../_kit/uk";
import {
  calculateRedundancy,
  LIMITS,
  MAX_YEARS,
  TAX_FREE,
  type LimitYear,
} from "./logic";

const PAY_PERIODS = [
  { value: "week", label: "Per week" },
  { value: "year", label: "Per year" },
] as const;

const EXAMPLE = {
  age: "45",
  years: "10",
  week: "600",
  year: "31,200",
  offer: "",
};

/** The youngest age at which a year of service can begin. */
const SCHOOL_LEAVER = 15;

/** Says "1 week" or "12 weeks". */
const weeksText = (value: number): string =>
  `${formatNumber(value, 1, "en-GB")} ${value === 1 ? "week" : "weeks"}`;

/** UK redundancy pay calculator UI: age, service and pay in, statutory redundancy and notice pay out. */
const UkRedundancyPayCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, {}, "en-GB");
  const [payPeriod, setPayPeriod] =
    useState<(typeof PAY_PERIODS)[number]["value"]>("week");
  const [limitYear, setLimitYear] = useState<LimitYear>("2026");
  const [northernIreland, setNorthernIreland] = useState(false);

  const age = figure("age", { min: 16, max: 100, integer: true });
  const years = figure("years", { max: 80, integer: true });
  const week = figure("week", { max: 1e6, exclusiveMin: true });
  const year = figure("year", { max: 1e8, exclusiveMin: true });
  const offer = figure("offer", { max: 1e8 });
  const yearsError =
    years.error ??
    (age.number !== undefined &&
    years.number !== undefined &&
    years.number > age.number - SCHOOL_LEAVER
      ? "Too many years for this age"
      : undefined);
  const weeklyPay =
    payPeriod === "week"
      ? week.number
      : year.number === undefined
        ? undefined
        : year.number / 52;

  const result =
    age.number !== undefined &&
    years.number !== undefined &&
    !yearsError &&
    weeklyPay !== undefined &&
    !offer.error
      ? calculateRedundancy({
          age: age.number,
          years: years.number,
          weeklyPay,
          northernIreland,
          limitYear,
          offer: offer.number,
        })
      : undefined;

  const checks: Check[] = [];
  if (result && weeklyPay !== undefined && years.number !== undefined) {
    if (!result.eligible)
      checks.push({
        level: "missing",
        text: "Statutory redundancy pay needs 2 full years with the same employer. Your contract may still promise you something.",
      });
    if (result.eligible && weeklyPay > result.limit)
      checks.push({
        level: "advice",
        text: `Only ${pounds(result.limit)} of your weekly pay counts. That is the legal limit, whatever you earn.`,
      });
    if (result.eligible && years.number > MAX_YEARS)
      checks.push({
        level: "advice",
        text: `Only your last ${MAX_YEARS} years count.`,
      });
    if (
      result.eligible &&
      offer.number !== undefined &&
      offer.number < result.statutory
    )
      checks.push({
        level: "missing",
        text: `The offer is ${pence(result.statutory - offer.number)} below the legal minimum.`,
      });
    if (result.redundancy > 0)
      checks.push(
        result.taxed > 0
          ? {
              level: "advice",
              text: `The first ${pounds(TAX_FREE)} of redundancy pay is tax-free. ${pounds(result.taxed)} of yours is above that and taxed as income.`,
            }
          : {
              level: "good",
              text: `Redundancy pay up to ${pounds(TAX_FREE)} is free of tax. Notice pay and holiday pay are taxed like wages.`,
            },
      );
  }

  const parts = result
    ? [
        { label: "Years from age 41", count: result.older, rate: 1.5 },
        { label: "Years from age 22 to 40", count: result.middle, rate: 1 },
        { label: "Years under age 22", count: result.younger, rate: 0.5 },
      ].filter(({ count }) => count > 0)
    : [];
  const rows = result
    ? [
        ...(offer.number !== undefined
          ? [{ label: "Offered", value: pence(offer.number) }]
          : []),
        ...(result.eligible
          ? [
              { label: "Weeks of pay", value: weeksText(result.weeks) },
              {
                label: "Weekly pay that counts",
                value: pence(result.countedPay),
              },
            ]
          : []),
        {
          label: "Shortest legal notice",
          value: weeksText(result.noticeWeeks),
        },
        { label: "Pay for that notice", value: pence(result.noticePay) },
        {
          label: "Redundancy and notice pay",
          value: pence(result.redundancy + result.noticePay),
          strong: true,
        },
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Your age when the job ends" {...age.props} />
            <NumberField
              label="Full years in the job"
              {...years.props}
              error={yearsError}
            />
          </div>
          <SegmentedControl
            label="Pay before tax"
            options={PAY_PERIODS}
            value={payPeriod}
            onChange={setPayPeriod}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {payPeriod === "week" ? (
              <NumberField
                label="Average weekly pay"
                prefix="£"
                hint="Over the 12 weeks before you got notice"
                {...week.props}
              />
            ) : (
              <NumberField label="Salary per year" prefix="£" {...year.props} />
            )}
            <NumberField
              label="Redundancy pay offered"
              prefix="£"
              hint="Optional, without notice and holiday pay"
              {...offer.props}
            />
            <SelectField
              label="When the job ends"
              value={limitYear}
              onChange={(value) => setLimitYear(value as LimitYear)}
              options={LIMITS}
            />
          </div>
          <FigureActions onClear={clear}>
            <Checkbox
              label="I work in Northern Ireland"
              checked={northernIreland}
              onChange={(event) => setNorthernIreland(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label="Statutory redundancy pay"
              value={pence(result.statutory)}
              note={
                result.eligible
                  ? "The least your employer must pay by law"
                  : "Under 2 years in the job"
              }
            />
            <ResultRows rows={rows} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                `Statutory redundancy pay: ${pence(result.statutory)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter your age, years in the job and pay</ResultEmpty>
        )
      }
      working={
        result &&
        result.eligible && (
          <Working
            steps={[
              ...parts.map(({ label, count, rate }) => ({
                label,
                sum: `${count} × ${rate} ${rate === 1 ? "week" : "weeks"}`,
                result: weeksText(count * rate),
              })),
              {
                label: "Statutory redundancy pay",
                sum: `${weeksText(result.weeks)} × ${pence(result.countedPay)}`,
                result: pence(result.statutory),
              },
            ]}
          />
        )
      }
    />
  );
};

export default UkRedundancyPayCalculator;
