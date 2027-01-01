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
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { addMonths, formatDay, parseDay } from "@/lib/dates";
import { formatNumber, formatRupees } from "@/lib/money";

import { fifteenDays, GRATUITY_CAP } from "../_kit/gratuity";
import {
  findGratuity,
  gratuityWages,
  isProRata,
  serviceBetween,
  type Ending,
  type Service,
} from "./logic";

const ENDINGS = [
  { value: "leaving", label: "Resigned, retired or laid off" },
  { value: "fixed-term", label: "Fixed-term contract" },
  { value: "death", label: "Death" },
  { value: "disablement", label: "Disablement" },
];

const MOST = { max: 1e9 };

/** Writes a length of service in words. */
const serviceText = ({ years, months, days }: Service): string =>
  [
    [years, "year"],
    [months, "month"],
    [days, "day"],
  ]
    .filter(([count]) => count)
    .map(([count, unit]) => `${count} ${unit}${count === 1 ? "" : "s"}`)
    .join(" ") || "0 days";

/** Works out the gratuity due under the labour code from pay and dates of service. */
const GratuityCalculator = () => {
  const [joined, setJoined] = useState("2017-06-12");
  const [lastDay, setLastDay] = useState("2026-12-31");
  const [ending, setEnding] = useState<Ending>("leaving");
  const { figure, clear } = useFigures({ basic: "45,000", whole: "80,000" });
  const basic = figure("basic", { ...MOST, exclusiveMin: true });
  const whole = figure("whole", MOST);

  const [from, to] = [parseDay(joined), parseDay(lastDay)];
  const order =
    from !== undefined && to !== undefined && to < from
      ? "The last day is before the first"
      : undefined;
  const low =
    basic.number !== undefined &&
    whole.number !== undefined &&
    whole.number < basic.number
      ? "Must be at least the basic pay"
      : undefined;
  const ready =
    from !== undefined &&
    to !== undefined &&
    !order &&
    !low &&
    !whole.error &&
    basic.number !== undefined;
  const wages = gratuityWages(basic.number ?? 0, whole.number);
  const answer = ready
    ? findGratuity(serviceBetween(from, to), ending, wages)
    : undefined;
  const lifted = wages > (basic.number ?? 0);

  const checks: Check[] = answer
    ? [
        ...(answer.status === "disputed"
          ? [
              {
                level: "advice",
                text: "You are past 4 years and 8 months. Some argue that 240 days worked in the fifth year complete it, and employers don't all agree. Ask yours before you resign.",
              } as const,
            ]
          : []),
        ...(answer.status !== "due" && ending === "leaving" && from
          ? [
              {
                level: "advice",
                text: `Five full years are complete at the end of ${formatDay(addMonths(from, 60) - 1)}.`,
              } as const,
            ]
          : []),
        ...(lifted
          ? [
              {
                level: "advice",
                text: `Your basic pay is under half of your whole pay, so gratuity is counted on ${formatRupees(wages)}, half of it.`,
              } as const,
            ]
          : []),
        ...(answer.capped
          ? [
              {
                level: "advice",
                text: `The sum comes to ${formatRupees(Math.round(answer.full))}. The law stops at ${formatRupees(GRATUITY_CAP)}, but an employer may pay more.`,
              } as const,
            ]
          : []),
        ...(isProRata(ending)
          ? [
              {
                level: "advice",
                text:
                  ending === "death"
                    ? "Service is counted to the month here. No minimum service is needed."
                    : "The Code pays fixed-term staff pro rata, so service is counted to the month. Some employers round more than six months up to a full year.",
              } as const,
            ]
          : []),
        ...(answer.status === "due"
          ? [
              {
                level: "good",
                text: "The employer has to pay within 30 days of the day it becomes due.",
              } as const,
            ]
          : []),
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <DateField
              label="First day at work"
              value={joined}
              onChange={setJoined}
            />
            <DateField
              label="Last day at work"
              value={lastDay}
              onChange={setLastDay}
              error={order}
            />
            <NumberField
              label="Last basic pay and DA per month"
              prefix="₹"
              {...basic.props}
            />
            <NumberField
              label="Last whole pay per month"
              prefix="₹"
              hint="With allowances and the employer's PF share. Leave blank if you don't know"
              {...whole.props}
              error={whole.error ?? low}
            />
            <SelectField
              label="How the job ends"
              value={ending}
              onChange={(value) => setEnding(value as Ending)}
              options={ENDINGS}
            />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              setJoined("");
              setLastDay("");
            }}
          />
        </>
      }
      results={
        answer ? (
          <>
            {answer.status === "due" ? (
              <ResultHero
                label="Gratuity"
                value={formatRupees(Math.round(answer.amount))}
                note={`For ${serviceText(answer.service)} of service.`}
              />
            ) : (
              <ResultHero
                label="Gratuity by law"
                value={
                  answer.status === "disputed" ? "Not certain" : "Not yet due"
                }
                note={`${serviceText(answer.service)} of service. ${ending === "leaving" ? "Five years" : "One year"} of service is needed. The sum would be ${formatRupees(Math.round(answer.amount))}.`}
                tone="bad"
              />
            )}
            <ResultRows
              rows={[
                { label: "Wages counted", value: formatRupees(wages) },
                {
                  label: "Years counted",
                  value: formatNumber(answer.years),
                },
                {
                  label: "For each year",
                  value: formatRupees(Math.round(fifteenDays(wages))),
                },
              ]}
            />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                `Service: ${serviceText(answer.service)}`,
                `Wages counted: ${formatRupees(wages)}`,
                `Years counted: ${formatNumber(answer.years)}`,
                `Gratuity: ${formatRupees(Math.round(answer.amount))}${answer.status === "due" ? "" : " (not certain or not yet due)"}`,
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            Enter both dates and the last basic pay to see the gratuity
          </ResultEmpty>
        )
      }
      working={
        answer && (
          <Working
            steps={[
              ...(lifted
                ? [
                    {
                      label: "Wages are at least half of the whole pay",
                      sum: `${formatRupees(whole.number ?? 0)} ÷ 2`,
                      result: formatRupees(wages),
                    },
                  ]
                : []),
              {
                label: "Fifteen days' wages, with 26 working days in a month",
                sum: `${formatRupees(wages)} ÷ 26 × 15`,
                result: formatRupees(fifteenDays(wages)),
              },
              {
                label: isProRata(ending)
                  ? "Service in years, part years included"
                  : "Full years; more than six months count as one more",
                sum: serviceText(answer.service),
                result: formatNumber(answer.years),
              },
              {
                label: "Multiply",
                sum: `${formatRupees(fifteenDays(wages))} × ${formatNumber(answer.years)}`,
                result: formatRupees(answer.full),
              },
            ]}
          />
        )
      }
    />
  );
};

export default GratuityCalculator;
