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

import { aud, audCents, AUSTRALIA, type Residency } from "../_kit/australia";
import { calculateTakeHome } from "./logic";

const PAY_TYPES = [
  { value: "salary", label: "Salary" },
  { value: "package", label: "Package with super" },
  { value: "hourly", label: "Hourly" },
] as const;

const RESIDENCIES: readonly { value: Residency; label: string }[] = [
  { value: "resident", label: "Australian resident" },
  { value: "foreign", label: "Foreign resident" },
  { value: "holiday", label: "Working holiday (417 or 462 visa)" },
];

const EXAMPLE = {
  salary: "90,000",
  hourly: "40",
  hours: "38",
  sacrifice: "",
};

/** Australian take-home pay calculator UI: pay in; tax, Medicare, study loan, super and net pay out. */
const AustraliaTakeHomePayCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, { hours: "38" }, "en-AU");
  const [payType, setPayType] =
    useState<(typeof PAY_TYPES)[number]["value"]>("salary");
  const [residency, setResidency] = useState<Residency>("resident");
  const [loan, setLoan] = useState(false);
  const [hospitalCover, setHospitalCover] = useState(false);

  const salary = figure("salary", { max: 1e8, exclusiveMin: true });
  const hourly = figure("hourly", { max: 100_000, exclusiveMin: true });
  const hours = figure("hours", { max: 168, exclusiveMin: true });
  const sacrifice = figure("sacrifice", { max: 1e8 });

  const hourlyGross =
    hourly.number !== undefined && hours.number !== undefined
      ? hourly.number * hours.number * 52
      : undefined;
  const gross = payType === "hourly" ? hourlyGross : salary.number;
  const result =
    gross !== undefined && !sacrifice.error
      ? calculateTakeHome({
          salary: gross,
          superIncluded: payType === "package",
          residency,
          loan,
          sacrifice: sacrifice.number ?? 0,
          hospitalCover,
        })
      : undefined;
  const answer = result && result.net >= 0 ? result : undefined;

  const lines = answer
    ? [
        { label: "Pay before tax", value: answer.base },
        { label: "Salary sacrifice", value: -answer.sacrifice },
        { label: "Income tax", value: -answer.tax },
        { label: "Medicare levy", value: -answer.medicare },
        { label: "Study loan", value: -answer.loan },
      ].filter(({ value }) => value !== 0)
    : [];

  const checks: Check[] = [];
  if (answer) {
    if (answer.offset > 0)
      checks.push({
        level: "good",
        text: `You also get ${aud(answer.offset)} of low income tax offset. It isn't in your pay. It lowers the tax on your return.`,
      });
    if (answer.surcharge > 0)
      checks.push({
        level: "advice",
        text: `Without private hospital cover, a single person at this income owes a Medicare levy surcharge of ${aud(answer.surcharge)} with the tax return. Families have higher limits.`,
      });
    if (answer.employerSuper + answer.sacrifice > AUSTRALIA.superCap)
      checks.push({
        level: "advice",
        text: `Super before tax would be ${aud(answer.employerSuper + answer.sacrifice)}, above the yearly cap of ${aud(AUSTRALIA.superCap)}. The part above it is taxed as income, unless you have unused cap from earlier years.`,
      });
    if (
      payType === "hourly" &&
      hourly.number !== undefined &&
      hourly.number < AUSTRALIA.minimumWage
    )
      checks.push({
        level: "advice",
        text: `The national minimum wage is $${AUSTRALIA.minimumWage} an hour for adults, and more for casual work. Lower rates apply to juniors and apprentices.`,
      });
  }

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What you know"
            options={PAY_TYPES}
            value={payType}
            onChange={setPayType}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {payType === "hourly" ? (
              <>
                <NumberField label="Hourly pay" prefix="$" {...hourly.props} />
                <NumberField label="Hours per week" {...hours.props} />
              </>
            ) : (
              <NumberField
                label={
                  payType === "package"
                    ? "Package per year, with super"
                    : "Salary per year, without super"
                }
                prefix="$"
                {...salary.props}
              />
            )}
            <SelectField
              label="For tax you are"
              value={residency}
              onChange={(value) => setResidency(value as Residency)}
              options={RESIDENCIES}
            />
            <NumberField
              label="Salary sacrifice to super per year"
              prefix="$"
              hint="Optional, on top of your employer's super"
              {...sacrifice.props}
            />
          </div>
          <FigureActions onClear={clear}>
            <Checkbox
              label="I have a HELP, HECS or other study loan"
              checked={loan}
              onChange={(event) => setLoan(event.target.checked)}
            />
            {residency === "resident" && (
              <Checkbox
                label="I have private hospital cover"
                checked={hospitalCover}
                onChange={(event) => setHospitalCover(event.target.checked)}
              />
            )}
          </FigureActions>
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label={`Take-home pay per fortnight, ${AUSTRALIA.year}`}
              value={audCents(answer.net / 26)}
              note={`${audCents(answer.net / 12)} a month, or ${aud(answer.net)} for the year`}
            />
            <ResultRows
              rows={[
                ...lines.map(({ label, value }) => ({
                  label,
                  value: audCents(value / 26),
                })),
                {
                  label: "Take-home pay per fortnight",
                  value: audCents(answer.net / 26),
                  strong: true,
                },
              ]}
            />
            <ResultRows
              rows={[
                {
                  label: "Employer's super for the year",
                  value: aud(answer.employerSuper),
                },
                {
                  label: "You keep",
                  value: formatPercent((answer.net / answer.base) * 100, 1),
                },
              ]}
            />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                ...lines.map(
                  ({ label, value }) => `${label}: ${audCents(value / 26)}`,
                ),
                `Take-home pay per fortnight: ${audCents(answer.net / 26)}`,
                `Employer's super for the year: ${aud(answer.employerSuper)}`,
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {result
              ? "The salary sacrifice is more than the pay allows"
              : "Enter your pay to see what you take home"}
          </ResultEmpty>
        )
      }
      working={
        answer && (
          <div className="space-y-6">
            <Working
              steps={[
                ...(payType === "package"
                  ? [
                      {
                        label: "Pay without super",
                        sum: `${aud(answer.base + answer.employerSuper)} − ${aud(answer.employerSuper)} super`,
                        result: aud(answer.base),
                      },
                    ]
                  : []),
                ...answer.bands.map(({ name, amount, rate, tax }) => ({
                  label: name,
                  sum: `${aud(amount)} × ${rate}%`,
                  result: aud(tax),
                })),
              ]}
            />
            <FigureTable
              caption="Your pay by year, month and fortnight"
              head={["Line", "Year", "Month", "Fortnight"]}
              rows={[
                ...lines,
                { label: "Take-home pay", value: answer.net },
              ].map(({ label, value }) => [
                label,
                aud(value),
                audCents(value / 12),
                audCents(value / 26),
              ])}
              note={`An estimate for 1 July 2026 to 30 June 2027${residency === "resident" ? ", if you claim the tax-free threshold from this job" : ""}. Payroll rounds each payday, so a payslip can differ by a dollar or two.`}
            />
          </div>
        )
      }
    />
  );
};

export default AustraliaTakeHomePayCalculator;
