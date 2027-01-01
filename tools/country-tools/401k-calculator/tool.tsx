"use client";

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
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { formatNumber, roundTo } from "@/lib/money";

import { dollars } from "../_kit/us";
import { LIMITS, matchPercent, projectPlan } from "./logic";

const EXAMPLE = {
  age: "35",
  retireAt: "65",
  pay: "75,000",
  raise: "3",
  contribution: "6",
  balance: "40,000",
  matchOne: "50",
  matchOneUpTo: "6",
  matchTwo: "",
  matchTwoUpTo: "",
  growth: "7",
  inflation: "2.5",
};

/** Writes a percentage without needless decimals. */
const percent = (value: number): string =>
  `${formatNumber(roundTo(value), 2, "en-US")}%`;

/** 401(k) calculator UI: balance at retirement, the employer's match, and the yearly limits. */
const Calculator401k = () => {
  const { figure, clear } = useFigures(EXAMPLE, {}, "en-US");
  const age = figure("age", { min: 16, max: 99, integer: true });
  const retireAt = figure("retireAt", { min: 17, max: 100, integer: true });
  const pay = figure("pay", { exclusiveMin: true, max: 1e8 });
  const raise = figure("raise", { max: 30 });
  const contribution = figure("contribution", { max: 100 });
  const balance = figure("balance", { max: 1e9 });
  const matchOne = figure("matchOne", { max: 500 });
  const matchOneUpTo = figure("matchOneUpTo", { max: 100 });
  const matchTwo = figure("matchTwo", { max: 500 });
  const matchTwoUpTo = figure("matchTwoUpTo", { max: 100 });
  const growth = figure("growth", { max: 30 });
  const inflation = figure("inflation", { max: 30 });

  const tooLate =
    age.number !== undefined &&
    retireAt.number !== undefined &&
    retireAt.number <= age.number;
  const match = [
    { percent: matchOne.number ?? 0, upTo: matchOneUpTo.number ?? 0 },
    { percent: matchTwo.number ?? 0, upTo: matchTwoUpTo.number ?? 0 },
  ];
  const blankOrFine = [
    raise,
    balance,
    matchOne,
    matchOneUpTo,
    matchTwo,
    matchTwoUpTo,
    growth,
    inflation,
  ].every((item) => !item.error);
  const result =
    age.number !== undefined &&
    retireAt.number !== undefined &&
    pay.number !== undefined &&
    contribution.number !== undefined &&
    !tooLate &&
    blankOrFine
      ? projectPlan({
          age: age.number,
          retireAt: retireAt.number,
          pay: pay.number,
          raise: raise.number ?? 0,
          contribution: contribution.number,
          match,
          balance: balance.number ?? 0,
          growth: growth.number ?? 0,
          inflation: inflation.number ?? 0,
        })
      : undefined;

  const rows = result
    ? [
        { label: "In your account now", value: dollars(balance.number ?? 0) },
        { label: "You put in", value: dollars(result.own) },
        { label: "Your employer puts in", value: dollars(result.employer) },
        { label: "Growth", value: dollars(result.growth) },
        {
          label: `Balance at ${retireAt.number}`,
          value: dollars(result.balance),
          strong: true,
        },
      ]
    : [];

  const checks: Check[] = [];
  if (result) {
    if (result.missedMatch >= 1)
      checks.push({
        level: "missing",
        text: `You leave ${dollars(result.missedMatch)} of your employer's match behind in ${LIMITS.year}. Put in ${percent(Math.ceil(result.matchNeeds * 100 - 1e-6) / 100)} of pay to get ${result.cappedMatch >= 1 ? "as much as the limits allow" : "all of it"}.`,
      });
    else if (result.cappedMatch >= 1)
      checks.push({
        level: "advice",
        text: `The legal limits on deposits come before the end of your employer's match, so ${dollars(result.cappedMatch)} of it is out of reach in ${LIMITS.year}.`,
      });
    else if (result.years[0].employer > 0)
      checks.push({
        level: "good",
        text: "You get the full match from your employer.",
      });
    checks.push(
      result.firstWanted > result.firstLimit
        ? {
            level: "advice",
            text: `${percent(contribution.number ?? 0)} of your pay is ${dollars(result.firstWanted)}, over your limit of ${dollars(result.firstLimit)} for ${LIMITS.year}. The limit is used here.`,
          }
        : {
            level: "good",
            text: `You put in ${dollars(result.firstWanted)} in ${LIMITS.year}. Your limit is ${dollars(result.firstLimit)}.`,
          },
    );
    if ((age.number ?? 0) >= 50 && (pay.number ?? 0) > LIMITS.rothCatchUpFrom)
      checks.push({
        level: "advice",
        text: `If this employer paid you more than ${dollars(LIMITS.rothCatchUpFrom)} in 2026, your catch-up money must go in as Roth.`,
      });
  }
  const first = result?.years[0];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label={`Your age at the end of ${LIMITS.year}`}
              {...age.props}
            />
            <NumberField
              label="Age when you retire"
              {...retireAt.props}
              error={
                tooLate ? "Must be above your age now" : retireAt.props.error
              }
            />
            <NumberField label="Pay per year" prefix="$" {...pay.props} />
            <NumberField
              label="You put in"
              suffix="%"
              hint="Of your pay, before tax or Roth"
              {...contribution.props}
            />
            <NumberField
              label="In your account now"
              prefix="$"
              {...balance.props}
            />
            <NumberField label="Raise per year" suffix="%" {...raise.props} />
            <NumberField
              label="Growth per year"
              suffix="%"
              hint="After fund fees"
              {...growth.props}
            />
            <NumberField
              label="Inflation per year"
              suffix="%"
              {...inflation.props}
            />
          </div>
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-sm font-semibold">
              Your employer&apos;s match
            </legend>
            <NumberField
              label="Employer adds"
              suffix="%"
              hint="50 means 50 cents per dollar"
              {...matchOne.props}
            />
            <NumberField
              label="On the first"
              suffix="%"
              hint="Of your pay"
              {...matchOneUpTo.props}
            />
            <NumberField
              label="Then adds"
              suffix="%"
              hint="Optional second step"
              {...matchTwo.props}
            />
            <NumberField
              label="On the next"
              suffix="%"
              hint="Of your pay"
              {...matchTwoUpTo.props}
            />
          </fieldset>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label={`Balance at ${retireAt.number}`}
              value={dollars(result.balance)}
              note={`Buys what ${dollars(result.inTodaysMoney)} buys today`}
            />
            <ResultRows rows={rows} />
            <CheckList checks={checks} />
            <CopyButton
              value={[
                ...rows.map(({ label, value }) => `${label}: ${value}`),
                `In today's money: ${dollars(result.inTodaysMoney)}`,
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter your ages, pay and share of pay</ResultEmpty>
        )
      }
      working={
        result &&
        first && (
          <div className="space-y-6">
            <Working
              steps={[
                {
                  label: `You put in during ${LIMITS.year}`,
                  sum: `${dollars(first.pay)} × ${percent(contribution.number ?? 0)}${result.firstWanted > result.firstLimit ? ", up to the limit" : ""}`,
                  result: dollars(first.own),
                },
                {
                  label: "Your employer adds",
                  sum: `${dollars(Math.min(first.pay, LIMITS.pay))} × ${percent(
                    matchPercent(
                      (first.own / Math.min(first.pay, LIMITS.pay)) * 100,
                      match,
                    ),
                  )}`,
                  result: dollars(first.employer),
                },
                {
                  label: "Balance after the first year, with growth",
                  sum: `${dollars(balance.number ?? 0)} + ${dollars(first.own + first.employer)} + ${dollars(first.growth)}`,
                  result: dollars(first.balance),
                },
              ]}
            />
            <FigureTable
              caption="Year by year"
              head={["Year", "Age", "You", "Employer", "Growth", "Balance"]}
              rows={result.years.map((row) => [
                String(row.year),
                String(row.age),
                dollars(row.own),
                dollars(row.employer),
                dollars(row.growth),
                dollars(row.balance),
              ])}
              note={`Deposits are spread over the year. Limits after ${LIMITS.year} aren't known yet, so they rise with your inflation figure.`}
            />
          </div>
        )
      }
    />
  );
};

export default Calculator401k;
