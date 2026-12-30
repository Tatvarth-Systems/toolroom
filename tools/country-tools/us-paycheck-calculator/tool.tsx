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
  cents,
  dollars,
  TAX_YEARS,
  topRate,
  WAGE_BASE,
  type FilingStatus,
  type TaxYear,
} from "../_kit/us";
import {
  calculatePaycheck,
  FREQUENCIES,
  type Frequency,
  type PayLines,
} from "./logic";

const PAY_TYPES = [
  { value: "salary", label: "Salary" },
  { value: "hourly", label: "Hourly" },
] as const;

const STATUSES: readonly { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single or married filing separately" },
  { value: "joint", label: "Married filing jointly" },
  { value: "head", label: "Head of household" },
];

const EXAMPLE = {
  salary: "65,000",
  hourly: "28",
  hours: "80",
  overtime: "",
  retirement: "5",
  preTax: "120",
  afterTax: "",
  state: "",
  local: "",
  children: "",
  dependents: "",
  deductions: "",
  extra: "",
};

const MONEY = { max: 1e8 };

/** US paycheck calculator UI: gross pay to take-home pay, with each tax and deduction on its own line. */
const UsPaycheckCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, {}, "en-US");
  const [yearText, setYearText] = useState<"2026" | "2027">("2027");
  const [payType, setPayType] =
    useState<(typeof PAY_TYPES)[number]["value"]>("salary");
  const [frequency, setFrequency] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [twoJobs, setTwoJobs] = useState(false);
  const year = Number(yearText) as TaxYear;
  const { periods } = FREQUENCIES.find(({ value }) => value === frequency)!;
  const hourly = payType === "hourly";

  const salary = figure("salary", { ...MONEY, exclusiveMin: true });
  const wage = figure("hourly", { max: 100_000, exclusiveMin: true });
  const hours = figure("hours", { max: 744 });
  const overtime = figure("overtime", { max: 744 });
  const retirement = figure("retirement", { max: 100 });
  const preTax = figure("preTax", MONEY);
  const afterTax = figure("afterTax", MONEY);
  const state = figure("state", { max: 20 });
  const local = figure("local", { max: 20 });
  const children = figure("children", { max: 20, integer: true });
  const dependents = figure("dependents", { max: 20, integer: true });
  const deductions = figure("deductions", MONEY);
  const extra = figure("extra", MONEY);

  /** Works out pay for one payday before anything is taken off. */
  const readGross = (): number | undefined => {
    if (!hourly)
      return salary.number === undefined ? undefined : salary.number / periods;
    if (wage.number === undefined || overtime.error) return undefined;
    if (hours.number === undefined) return undefined;
    return wage.number * (hours.number + (overtime.number ?? 0) * 1.5);
  };
  const gross = readGross();
  const optional = [
    retirement,
    preTax,
    afterTax,
    state,
    local,
    children,
    dependents,
    deductions,
    extra,
  ];
  const result =
    gross !== undefined && gross > 0 && optional.every((item) => !item.error)
      ? calculatePaycheck({
          year,
          status,
          periods,
          gross,
          retirementPercent: retirement.number ?? 0,
          preTax: preTax.number ?? 0,
          afterTax: afterTax.number ?? 0,
          twoJobs,
          children: children.number ?? 0,
          otherDependents: dependents.number ?? 0,
          extraDeductions: deductions.number ?? 0,
          extraWithholding: extra.number ?? 0,
          statePercent: state.number ?? 0,
          localPercent: local.number ?? 0,
        })
      : undefined;
  const answer = result && result.paycheck.net >= 0 ? result : undefined;

  /** Lists the lines of a pay stub, leaving out the ones that are zero. */
  const lines = (pay: PayLines) =>
    (
      [
        ["Gross pay", pay.gross],
        ["401(k)", -pay.retirement],
        ["Health and other pre-tax", -pay.preTax],
        ["Federal income tax", -pay.federal],
        ["Social Security", -pay.socialSecurity],
        ["Medicare", -pay.medicare],
        ["State income tax", -pay.state],
        ["Local and other taxes", -pay.local],
        ["After-tax deductions", -pay.afterTax],
      ] as const
    ).map(([label, value]) => ({ label, value }));

  const rows = answer
    ? [
        ...lines(answer.paycheck)
          .filter(
            ({ label, value }) => value !== 0 || label === "Federal income tax",
          )
          .map(({ label, value }) => ({ label, value: cents(value) })),
        {
          label: "Take-home pay",
          value: cents(answer.paycheck.net),
          strong: true,
        },
      ]
    : [];

  const checks: Check[] = [];
  if (answer) {
    const yearlyGross = answer.yearly.gross;
    if (state.number === undefined)
      checks.push({
        level: "advice",
        text: "No state tax is counted yet. Enter your state's rate, or leave it blank if your state doesn't tax wages.",
      });
    if (answer.socialSecurityEndsOn !== undefined)
      checks.push({
        level: "advice",
        text: `Your pay passes the ${dollars(WAGE_BASE[year])} Social Security limit on payday ${answer.socialSecurityEndsOn} of ${periods}. After that, no Social Security is taken for the rest of the year.`,
      });
    if (
      answer.credits > 0 &&
      yearlyGross > (status === "joint" ? 400_000 : 200_000)
    )
      checks.push({
        level: "advice",
        text: "At this income the credits for children and dependents shrink. Form W-4 asks you to work them out with its own worksheet.",
      });
  }
  const top =
    answer && topRate(answer.taxable, year, status, twoJobs ? 0.5 : 1);
  const taxShare =
    answer &&
    ((answer.paycheck.federal +
      answer.paycheck.socialSecurity +
      answer.paycheck.medicare +
      answer.paycheck.state +
      answer.paycheck.local) /
      answer.paycheck.gross) *
      100;

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="flex flex-wrap gap-3">
            <SegmentedControl
              label="Tax year"
              options={TAX_YEARS}
              value={yearText}
              onChange={setYearText}
            />
            <SegmentedControl
              label="How you are paid"
              options={PAY_TYPES}
              value={payType}
              onChange={setPayType}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {hourly ? (
              <>
                <NumberField label="Hourly pay" prefix="$" {...wage.props} />
                <NumberField
                  label="Regular hours per paycheck"
                  hint="80 for two weeks of 40 hours"
                  {...hours.props}
                />
                <NumberField
                  label="Overtime hours per paycheck"
                  hint="Optional, paid at 1.5 times"
                  {...overtime.props}
                />
              </>
            ) : (
              <NumberField
                label="Salary per year"
                prefix="$"
                {...salary.props}
              />
            )}
            <SelectField
              label="How often you are paid"
              value={frequency}
              onChange={(value) => setFrequency(value as Frequency)}
              options={FREQUENCIES}
            />
            <SelectField
              label="Filing status"
              value={status}
              onChange={(value) => setStatus(value as FilingStatus)}
              options={STATUSES}
            />
            <NumberField
              label="State income tax"
              suffix="%"
              hint="Your average rate, if your state taxes wages"
              {...state.props}
            />
            <NumberField
              label="Local and other payroll taxes"
              suffix="%"
              hint="City tax or state disability, for example"
              {...local.props}
            />
          </div>
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-sm font-semibold">
              Taken from each paycheck
            </legend>
            <NumberField
              label="Traditional 401(k)"
              suffix="%"
              hint="Share of your gross pay"
              {...retirement.props}
            />
            <NumberField
              label="Health insurance and other pre-tax"
              prefix="$"
              hint="Premiums, HSA or FSA through your employer"
              {...preTax.props}
            />
            <NumberField
              label="After-tax deductions"
              prefix="$"
              hint="Roth 401(k), union dues or garnishments"
              {...afterTax.props}
            />
          </fieldset>
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-sm font-semibold">
              From your Form W-4, if filled in
            </legend>
            <NumberField label="Children under 17" {...children.props} />
            <NumberField label="Other dependents" {...dependents.props} />
            <NumberField
              label="Deductions for the year, Step 4(b)"
              prefix="$"
              {...deductions.props}
            />
            <NumberField
              label="Extra withholding, Step 4(c)"
              prefix="$"
              hint="Per paycheck"
              {...extra.props}
            />
          </fieldset>
          <FigureActions onClear={clear}>
            <Checkbox
              label="The two-jobs box in Step 2 is checked"
              checked={twoJobs}
              onChange={(event) => setTwoJobs(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        answer && taxShare !== undefined && top !== undefined ? (
          <>
            <ResultHero
              label={`Take-home pay, ${yearText}`}
              value={cents(answer.paycheck.net)}
              note={`Per paycheck, or ${dollars(answer.yearly.net)} for the year`}
            />
            <ResultRows rows={rows} />
            <ResultRows
              rows={[
                {
                  label: "All taxes as a share of gross pay",
                  value: formatPercent(taxShare, 1),
                },
                {
                  label: "Federal rate on your next dollar",
                  value: `${top}%`,
                },
              ]}
            />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={rows
                .map(({ label, value }) => `${label}: ${value}`)
                .join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {result
              ? "The deductions are larger than the paycheck"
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
                  label: "Pay for the year that federal tax applies to",
                  sum: `${cents(
                    answer.paycheck.gross -
                      answer.paycheck.preTax -
                      answer.paycheck.retirement,
                  )} × ${periods} − ${dollars(answer.deduction)} deduction`,
                  result: dollars(answer.taxable),
                },
                {
                  label: "Federal income tax per paycheck",
                  sum: `Tax on ${dollars(answer.taxable)}${answer.credits > 0 ? ` − ${dollars(answer.credits)} credits` : ""} ÷ ${periods}${extra.number ? ` + ${cents(extra.number)}` : ""}`,
                  result: cents(answer.paycheck.federal),
                },
                {
                  label: "Social Security",
                  sum: `${cents(answer.paycheck.gross - answer.paycheck.preTax)} × 6.2%`,
                  result: cents(answer.paycheck.socialSecurity),
                },
                {
                  label: "Medicare",
                  sum: `${cents(answer.paycheck.gross - answer.paycheck.preTax)} × 1.45%`,
                  result: cents(answer.paycheck.medicare),
                },
              ]}
            />
            <FigureTable
              caption="Where a year's pay goes"
              head={["Line", "Per paycheck", "Per year"]}
              rows={[
                ...lines(answer.paycheck).map(({ label, value }, index) => [
                  label,
                  cents(value),
                  dollars(lines(answer.yearly)[index].value),
                ]),
                [
                  "Take-home pay",
                  cents(answer.paycheck.net),
                  dollars(answer.yearly.net),
                ],
              ]}
              note="An estimate. The year counts the Social Security limit and the extra 0.9% Medicare tax above $200,000."
            />
          </div>
        )
      }
    />
  );
};

export default UsPaycheckCalculator;
