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
import { SelectField } from "@/components/ui/select-field";
import { formatPercent } from "@/lib/money";

import { PAYROLL, pence, pounds } from "../_kit/uk";
import { calculateEmployerCost, LEVY_RATE } from "./logic";

const STAFF_KINDS = [
  { value: "standard", label: "Most employees" },
  { value: "under21", label: "Under 21" },
  { value: "apprentice", label: "Apprentice under 25" },
  { value: "veteran", label: "Veteran, first year in a civilian job" },
] as const;

const PENSION_BASES = [
  { value: "band", label: "Pay between £6,240 and £50,270" },
  { value: "all", label: "All pay" },
] as const;

const EXAMPLE = {
  salary: "30,000",
  staff: "1",
  pension: "3",
  used: "",
  other: "",
  hours: "37.5",
  holiday: "28",
};

/** UK employer cost calculator UI: a salary in, the full yearly cost of the employee out. */
const UkEmployerCostCalculator = () => {
  const { figure, clear } = useFigures(
    EXAMPLE,
    { staff: "1", pension: "3", hours: "37.5", holiday: "28" },
    "en-GB",
  );
  const [kind, setKind] =
    useState<(typeof STAFF_KINDS)[number]["value"]>("standard");
  const [basis, setBasis] =
    useState<(typeof PENSION_BASES)[number]["value"]>("band");
  const [claims, setClaims] = useState(false);
  const [levy, setLevy] = useState(false);

  const salary = figure("salary", { max: 1e8, exclusiveMin: true });
  const staff = figure("staff", { min: 1, max: 100_000, integer: true });
  const pension = figure("pension", { max: 100 });
  const used = figure("used", { max: PAYROLL.employmentAllowance });
  const other = figure("other", { max: 1e8 });
  const hours = figure("hours", { max: 168 });
  const holiday = figure("holiday", { max: 200 });

  const result =
    salary.number !== undefined &&
    staff.number !== undefined &&
    [pension, other, hours, holiday, ...(claims ? [used] : [])].every(
      ({ error }) => !error,
    )
      ? calculateEmployerCost({
          salary: salary.number,
          staff: staff.number,
          reducedInsurance: kind !== "standard",
          pensionPercent: pension.number ?? 0,
          pensionOnAllPay: basis === "all",
          allowance: claims
            ? PAYROLL.employmentAllowance - (used.number ?? 0)
            : 0,
          levy,
          other: other.number ?? 0,
          hoursPerWeek: hours.number ?? 0,
          holidayDays: holiday.number ?? 0,
        })
      : undefined;
  const people = staff.number ?? 1;

  const lines = result
    ? [
        { label: people === 1 ? "Salary" : "Salaries", value: result.salaries },
        { label: "Employer's National Insurance", value: result.insurance },
        { label: "Employment Allowance", value: -result.allowanceUsed },
        { label: "Employer's pension", value: result.pension },
        { label: "Apprenticeship Levy", value: result.levy },
        { label: "Other costs", value: result.other },
      ].filter(({ value }) => value !== 0)
    : [];

  const checks: Check[] = [];
  if (result) {
    if (
      kind === "standard" &&
      result.hourlyPay !== undefined &&
      result.hourlyPay < PAYROLL.minimumWage
    )
      checks.push({
        level: "missing",
        text: `This is about ${pence(result.hourlyPay)} an hour, below the £${PAYROLL.minimumWage} minimum wage from age 21.`,
      });
    if (!claims && result.insurance > 0)
      checks.push({
        level: "advice",
        text: `Many small employers can claim the Employment Allowance, which takes up to ${pounds(PAYROLL.employmentAllowance)} a year off this National Insurance.`,
      });
    if ((pension.number ?? 0) < 3)
      checks.push({
        level: "advice",
        text: "Employers must usually pay in at least 3% for staff from age 22 to State Pension age who earn £10,000 a year or more.",
      });
  }

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Salary per year"
              prefix="£"
              hint="For one employee"
              {...salary.props}
            />
            <NumberField label="Employees on this salary" {...staff.props} />
            <SelectField
              label="Kind of employee"
              value={kind}
              onChange={(value) =>
                setKind(value as (typeof STAFF_KINDS)[number]["value"])
              }
              options={STAFF_KINDS}
            />
            <NumberField
              label="Your pension contribution"
              suffix="%"
              hint="At least 3% for most employees"
              {...pension.props}
            />
            <SelectField
              label="Pension is worked out on"
              value={basis}
              onChange={(value) =>
                setBasis(value as (typeof PENSION_BASES)[number]["value"])
              }
              options={PENSION_BASES}
            />
            <NumberField
              label="Other costs per employee"
              prefix="£"
              hint="Laptop, training or insurance, per year"
              {...other.props}
            />
            <NumberField label="Hours per week" {...hours.props} />
            <NumberField
              label="Days of paid holiday"
              hint="With bank holidays, for a 5-day week"
              {...holiday.props}
            />
            {claims && (
              <NumberField
                label="Allowance used by other staff"
                prefix="£"
                hint={`Out of ${pounds(PAYROLL.employmentAllowance)} for the tax year`}
                {...used.props}
              />
            )}
          </div>
          <FigureActions onClear={clear}>
            <Checkbox
              label="We claim the Employment Allowance"
              checked={claims}
              onChange={(event) => setClaims(event.target.checked)}
            />
            <Checkbox
              label="We pay the Apprenticeship Levy (pay bill above £3 million)"
              checked={levy}
              onChange={(event) => setLevy(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label={`Cost to the employer, tax year ${PAYROLL.year}`}
              value={pounds(result.total)}
              note={`Per year, or ${pounds(result.total / 12)} a month`}
            />
            <ResultRows
              rows={[
                ...lines.map(({ label, value }) => ({
                  label,
                  value: pounds(value),
                })),
                { label: "Total", value: pounds(result.total), strong: true },
              ]}
            />
            <ResultRows
              rows={[
                ...(people > 1
                  ? [
                      {
                        label: "Per employee",
                        value: pounds(result.perPerson),
                      },
                    ]
                  : []),
                {
                  label: "On top of salary",
                  value: formatPercent(result.onTop, 1),
                },
                ...(result.perHour !== undefined
                  ? [
                      {
                        label: "Per hour worked, after holidays",
                        value: pence(result.perHour),
                      },
                    ]
                  : []),
              ]}
            />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                ...lines.map(
                  ({ label, value }) => `${label}: ${pounds(value)}`,
                ),
                `Total: ${pounds(result.total)}`,
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter a salary to see the full cost</ResultEmpty>
        )
      }
      working={
        result &&
        salary.number !== undefined && (
          <div className="space-y-6">
            <Working
              steps={[
                {
                  label: "Employer's National Insurance",
                  sum: `(${pounds(salary.number)} − ${pounds(kind === "standard" ? PAYROLL.secondaryThreshold : PAYROLL.upperLimit)}, if above zero) × ${PAYROLL.employerRate}%${people > 1 ? ` × ${people}` : ""}`,
                  result: pounds(result.insurance),
                },
                {
                  label: "Employer's pension",
                  sum: `${basis === "all" ? pounds(salary.number) : pounds(Math.max(0, Math.min(salary.number, PAYROLL.pensionTo) - PAYROLL.pensionFrom))} × ${pension.number ?? 0}%${people > 1 ? ` × ${people}` : ""}`,
                  result: pounds(result.pension),
                },
                ...(levy
                  ? [
                      {
                        label: "Apprenticeship Levy",
                        sum: `${pounds(result.salaries)} × ${LEVY_RATE}%`,
                        result: pounds(result.levy),
                      },
                    ]
                  : []),
              ]}
            />
            <FigureTable
              caption="Cost by year, month and week"
              head={["Line", "Year", "Month", "Week"]}
              rows={[...lines, { label: "Total", value: result.total }].map(
                ({ label, value }) => [
                  label.replace("National Insurance", "NI"),
                  pounds(value),
                  pounds(value / 12),
                  pounds(value / 52),
                ],
              )}
              note="An estimate for 6 April 2026 to 5 April 2027, for a full year at the same pay."
            />
          </div>
        )
      }
    />
  );
};

export default UkEmployerCostCalculator;
