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
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatPercent, formatRupees } from "@/lib/money";

import {
  PF_CEILING,
  PF_INTEREST,
  pfMonth,
  TAXED_ABOVE,
  type PfBase,
} from "../_kit/provident-fund";
import { growFund } from "./logic";

const BASES = [
  { value: "ceiling", label: "Pay up to ₹25,000" },
  { value: "full", label: "All of my basic pay" },
];

const MOST = { max: 1e10 };

/** Rounds to the rupee and writes it. */
const rupees = (value: number): string => formatRupees(Math.round(value));

/** Splits the monthly PF contribution and grows the balance year by year. */
const EpfCalculator = () => {
  const [base, setBase] = useState<PfBase>("ceiling");
  const [pensionMember, setPensionMember] = useState(true);
  const { figure, clear } = useFigures(
    {
      basic: "32,000",
      balance: "1,50,000",
      years: "25",
      raise: "6",
      interest: String(PF_INTEREST),
      voluntaryPercent: "",
    },
    { interest: String(PF_INTEREST) },
  );
  const basic = figure("basic", { ...MOST, exclusiveMin: true });
  const balance = figure("balance", MOST);
  const years = figure("years", { min: 1, max: 45, integer: true });
  const raise = figure("raise", { max: 30 });
  const interest = figure("interest", { max: 20 });
  const voluntary = figure("voluntaryPercent", { max: 88 });

  const ready =
    basic.number !== undefined &&
    years.number !== undefined &&
    interest.number !== undefined &&
    !balance.error &&
    !raise.error &&
    !voluntary.error;
  const plan = {
    basic: basic.number ?? 0,
    base,
    pensionMember,
    voluntaryPercent: voluntary.number ?? 0,
    balance: balance.number ?? 0,
    raise: raise.number ?? 0,
    interest: interest.number ?? 0,
    years: years.number ?? 0,
  };
  const month = pfMonth(plan.basic, plan);
  const growth = growFund(plan);

  const checks: Check[] = [
    ...(plan.basic <= PF_CEILING
      ? [
          {
            level: pensionMember ? "good" : "advice",
            text: pensionMember
              ? "At this pay, PF and pension membership are compulsory in establishments under the law."
              : "With pay up to ₹25,000 you have to be in the pension scheme too. Tick the box above.",
          } as const,
        ]
      : []),
    ...(plan.basic > PF_CEILING && base === "ceiling"
      ? [
          {
            level: "advice",
            text: "Your PF doesn't grow with your pay, because it stops at ₹25,000 of wages.",
          } as const,
        ]
      : []),
    ...((month.employee + month.voluntary) * 12 > TAXED_ABOVE
      ? [
          {
            level: "advice",
            text: "Interest on the part of your own contributions above ₹2.5 lakh a year is taxed.",
          } as const,
        ]
      : []),
    ...(pensionMember
      ? [
          {
            level: "advice",
            text: `${rupees(month.pension)} a month goes to your pension. It is not in this balance and earns no interest for you.`,
          } as const,
        ]
      : []),
  ];

  const rows = [
    { label: "Your share, 12%", value: rupees(month.employee) },
    ...(month.voluntary
      ? [{ label: "Your extra (VPF)", value: rupees(month.voluntary) }]
      : []),
    { label: "Employer's share to PF", value: rupees(month.employer) },
    { label: "Employer's share to pension", value: rupees(month.pension) },
    {
      label: "Into your PF each month",
      value: rupees(month.employee + month.voluntary + month.employer),
      strong: true,
    },
  ];
  const totals = [
    { label: "You put in", value: rupees(growth.employee) },
    { label: "Employer puts in", value: rupees(growth.employer) },
    { label: "Interest", value: rupees(growth.interest) },
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Basic pay and DA per month"
              prefix="₹"
              {...basic.props}
            />
            <SelectField
              label="PF is cut on"
              value={base}
              onChange={(value) => setBase(value as PfBase)}
              options={BASES}
            />
            <NumberField
              label="PF balance today"
              prefix="₹"
              hint="From your passbook, or 0"
              {...balance.props}
            />
            <NumberField
              label="Years to go"
              hint="Until you retire or stop"
              {...years.props}
            />
            <NumberField
              label="Pay rise each year"
              suffix="%"
              {...raise.props}
            />
            <NumberField
              label="Interest per year"
              suffix="%"
              hint="8.25% for 2025-26. It is set again every year"
              {...interest.props}
            />
            <NumberField
              label="Extra you add (VPF)"
              suffix="%"
              hint="Share of basic pay, beyond the 12%"
              {...voluntary.props}
            />
          </div>
          <FigureActions onClear={clear}>
            <Checkbox
              label="I'm in the pension scheme (EPS)"
              checked={pensionMember}
              onChange={(event) => setPensionMember(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        ready ? (
          <>
            <ResultHero
              label={`PF balance after ${plan.years} year${plan.years === 1 ? "" : "s"}`}
              value={rupees(growth.balance)}
              note={`${formatPercent(growth.balance ? (growth.interest / growth.balance) * 100 : 0, 0)} of it is interest.`}
            />
            <ResultRows rows={totals} />
            <h2 className="font-sans text-sm font-semibold tracking-normal">
              Each month now
            </h2>
            <ResultRows rows={rows} />
            {checks.length > 0 && (
              <CheckList title="Good to know" checks={checks} />
            )}
            <CopyButton
              value={[
                `Balance after ${plan.years} years: ${rupees(growth.balance)}`,
                ...[...totals, ...rows].map(
                  ({ label, value }) => `${label}: ${value}`,
                ),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            Enter your basic pay, the years to go and the interest rate
          </ResultEmpty>
        )
      }
      working={
        ready && (
          <FigureTable
            caption="Year by year"
            head={["Year", "You", "Employer", "Interest", "Balance"]}
            rows={growth.rows.map((row) => [
              String(row.year),
              rupees(row.employee),
              rupees(row.employer),
              rupees(row.interest),
              rupees(row.balance),
            ])}
            note="Interest is counted on each month's opening balance and added at the end of the year."
          />
        )
      }
    />
  );
};

export default EpfCalculator;
