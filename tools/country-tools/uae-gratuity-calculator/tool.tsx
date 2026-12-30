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
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { addMonths, formatDay, parseDay } from "@/lib/dates";
import { formatMoney, formatNumber, roundTo } from "@/lib/money";

import { calculateGratuity, RULES, type Service } from "./logic";

const EXAMPLE = {
  basic: "10,000",
  unpaid: "0",
  hours: "100",
  owed: "",
};

/** Years of service shown in the table of what staying longer brings. */
const MILESTONES = [1, 2, 3, 5, 7, 10, 15, 20];

/** Formats dirhams, rounded to whole ones. */
const dirhams = (value: number): string =>
  formatMoney(Math.round(value), "AED");

/** Formats dirhams and fils. */
const fils = (value: number): string =>
  formatMoney(roundTo(value), "AED", { fixed: true });

/** Writes a number the way it is written in English in the UAE. */
const plain = (value: number, decimals = 2): string =>
  formatNumber(value, decimals, "en-AE");

/** Says "6 years and 306 days". */
const serviceText = ({ years, days }: Service): string =>
  `${years} ${years === 1 ? "year" : "years"} and ${days} ${days === 1 ? "day" : "days"}`;

/** UAE gratuity calculator UI: basic salary and dates in, end-of-service gratuity out. */
const UaeGratuityCalculator = () => {
  const { figure, clear } = useFigures(
    EXAMPLE,
    { unpaid: "0", hours: "100" },
    "en-AE",
  );
  const [startText, setStartText] = useState("2020-03-01");
  const [endText, setEndText] = useState("2026-12-31");

  const start = parseDay(startText);
  const end = parseDay(endText);
  const length =
    start !== undefined && end !== undefined ? end - start + 1 : undefined;
  const endError =
    length !== undefined && length < 1
      ? "Must be after the first day"
      : length !== undefined && length > 80 * 366
        ? "Check the year"
        : undefined;

  const basic = figure("basic", { max: 1e8, exclusiveMin: true });
  const unpaid = figure("unpaid", {
    max: endError ? undefined : length,
    integer: true,
  });
  const hours = figure("hours", { max: 100, exclusiveMin: true });
  const owed = figure("owed", { max: 1e9 });

  const result =
    basic.number !== undefined &&
    start !== undefined &&
    end !== undefined &&
    !endError &&
    !unpaid.error &&
    hours.number !== undefined &&
    !owed.error
      ? calculateGratuity({
          basic: basic.number,
          start,
          end,
          unpaidDays: unpaid.number ?? 0,
          hoursPercent: hours.number,
          owed: owed.number ?? 0,
        })
      : undefined;

  const checks: Check[] = [];
  if (result && start !== undefined && end !== undefined) {
    const capped = result.beforeCap > result.cap;
    if (!result.eligible)
      checks.push({
        level: "missing",
        text: `Gratuity needs one full year of service. ${unpaid.number ? "With your unpaid days, the" : "Your"} first year is complete on ${formatDay(addMonths(start + (unpaid.number ?? 0), 12) - 1)}.`,
      });
    if (capped)
      checks.push({
        level: "advice",
        text: `The law limits gratuity to two years' wages. The full sum would be ${dirhams(result.beforeCap)}.`,
      });
    if (result.eligible && (owed.number ?? 0) > result.gratuity)
      checks.push({
        level: "advice",
        text: "What you owe is more than the gratuity, so nothing is left to pay out. The rest may still be claimed from you.",
      });
    if (result.eligible)
      checks.push({
        level: "good",
        text: `Your employer must pay within ${RULES.payWithin} days of the end of the contract, by ${formatDay(end + RULES.payWithin)}.`,
      });
    if (result.eligible && !capped)
      checks.push({
        level: "good",
        text: `At this salary, each further month adds about ${dirhams(result.perMonth)}. A pay rise lifts the whole sum, because the last basic salary counts for all years.`,
      });
  }

  const rows = result
    ? [
        { label: "Service that counts", value: serviceText(result.service) },
        { label: "Basic pay per day", value: fils(result.dailyPay) },
        ...(result.eligible
          ? [
              {
                label: "Days of pay",
                value: plain(result.daysOfPay),
              },
              { label: "Gratuity", value: fils(result.gratuity) },
              ...(owed.number
                ? [{ label: "You owe", value: `−${fils(owed.number)}` }]
                : []),
              {
                label: "To be paid",
                value: fils(result.payable),
                strong: true,
              },
            ]
          : []),
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Basic salary per month"
              prefix="AED"
              hint="Without housing, transport or other allowances"
              {...basic.props}
            />
            <NumberField
              label="Days of unpaid absence"
              hint="In all your years there"
              {...unpaid.props}
            />
            <DateField
              label="First day in the job"
              value={startText}
              onChange={setStartText}
            />
            <DateField
              label="Last day in the job"
              value={endText}
              onChange={setEndText}
              error={endError}
            />
            <NumberField
              label="Your hours, compared with full time"
              suffix="%"
              hint="For part-time, use the full-time basic salary above"
              {...hours.props}
            />
            <NumberField
              label="Money you owe your employer"
              prefix="AED"
              hint="Optional, such as a loan"
              {...owed.props}
            />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              setStartText("");
              setEndText("");
            }}
          />
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label="End-of-service gratuity"
              value={dirhams(result.payable)}
              note={
                result.eligible
                  ? `For ${serviceText(result.service)}`
                  : "Less than one full year of service"
              }
            />
            <ResultRows rows={rows} />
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
            Enter your basic salary and dates to see your gratuity
          </ResultEmpty>
        )
      }
      working={
        result &&
        basic.number !== undefined && (
          <div className="space-y-6">
            {result.eligible && (
              <Working
                steps={[
                  {
                    label: "Basic pay per day",
                    sum: `${dirhams(basic.number)} ÷ ${RULES.daysInMonth}`,
                    result: fils(result.dailyPay),
                  },
                  {
                    label: `Years 1 to ${RULES.firstYears}`,
                    sum: `${plain(result.first, 3)} years × ${RULES.firstDays} days`,
                    result: `${plain(result.first * RULES.firstDays)} days`,
                  },
                  ...(result.later > 0
                    ? [
                        {
                          label: `After ${RULES.firstYears} years`,
                          sum: `${plain(result.later, 3)} years × ${RULES.laterDays} days`,
                          result: `${plain(result.later * RULES.laterDays)} days`,
                        },
                      ]
                    : []),
                  {
                    label: "Gratuity",
                    sum: `${plain(result.daysOfPay)} days × ${fils(result.dailyPay)}${hours.number === 100 ? "" : ` × ${plain(hours.number ?? 0)}%`}`,
                    result: fils(result.beforeCap),
                  },
                ]}
              />
            )}
            <FigureTable
              caption="Gratuity by years of service"
              head={["Full years", "Gratuity", "Days of pay"]}
              rows={MILESTONES.map((years) => {
                // A start on 1 January keeps leap days out of the full years.
                const day = Date.UTC(2001, 0, 1) / 86_400_000;
                const answer = calculateGratuity({
                  basic: basic.number ?? 0,
                  start: day,
                  end: addMonths(day, years * 12) - 1,
                  unpaidDays: 0,
                  hoursPercent: hours.number ?? 100,
                  owed: 0,
                });
                return [
                  String(years),
                  dirhams(answer.gratuity),
                  plain(answer.daysOfPay),
                ];
              })}
              note="At the salary and hours you entered, without unpaid days. An estimate, not a legal decision."
            />
          </div>
        )
      }
    />
  );
};

export default UaeGratuityCalculator;
