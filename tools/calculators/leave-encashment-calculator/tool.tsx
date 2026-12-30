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
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, formatRupees as rupees } from "@/lib/money";

import { leavePay, MONTH_DAYS, MOST_DAYS, taxFreeLeave } from "./logic";

const WHEN = [
  { value: "leaving", label: "Retiring or leaving" },
  { value: "service", label: "Still in service" },
] as const;

/** What unused leave pays, and how much of it is free of income tax. */
const LeaveEncashmentCalculator = () => {
  const [when, setWhen] = useState<string>("leaving");
  const isLeaving = when === "leaving";
  const { figure, clear } = useFigures(
    {
      basic: "180000",
      ida: "59.1",
      earned: "270",
      half: "120",
      most: String(MOST_DAYS),
      years: "32",
      average: "",
      claimed: "",
    },
    { most: String(MOST_DAYS) },
    "en-IN",
  );
  const basic = figure("basic", { exclusiveMin: true, max: 1e7 });
  const ida = figure("ida", { min: -10, max: 1000 });
  const earned = figure("earned", { max: 2000 });
  const half = figure("half", { max: 5000 });
  const most = figure("most", { exclusiveMin: true, max: 2000 });
  const years = figure("years", { max: 60, integer: true });
  const average = figure("average", { max: 1e8 });
  const claimed = figure("claimed", { max: 1e8 });
  const isReady =
    basic.number !== undefined &&
    earned.number !== undefined &&
    most.number !== undefined &&
    ![ida, half].some(({ error }) => error) &&
    (!isLeaving ||
      (years.number !== undefined && !average.error && !claimed.error));
  const pay = isReady
    ? basic.number! * (1 + (ida.number ?? 0) / 100)
    : undefined;
  const paid =
    pay !== undefined
      ? leavePay({
          pay,
          earned: earned.number!,
          half: isLeaving ? (half.number ?? 0) : 0,
          most: most.number!,
        })
      : undefined;
  const free =
    paid && isLeaving
      ? taxFreeLeave({
          average: average.number || pay!,
          // The law counts leave at credit, also days above the employer's limit.
          earnedDays: earned.number!,
          years: years.number!,
          received: paid.forEarned,
          claimed: claimed.number ?? 0,
        })
      : undefined;
  const taxFree = free?.amount ?? 0;
  const checks: Check[] = paid
    ? [
        ...(paid.lostDays > 0
          ? [
              {
                level: "advice" as const,
                text: `${formatNumber(paid.lostDays, 1)} days are above the limit and aren't paid.`,
              },
            ]
          : []),
        ...(paid.halfDays > 0
          ? [
              {
                level: "advice" as const,
                text: "The tax rule speaks of earned leave, so this page counts the half-pay part as taxed. Ask your accounts office.",
              },
            ]
          : []),
        ...(!isLeaving
          ? [
              {
                level: "advice" as const,
                text: "Leave paid out while you are in service is taxed like salary.",
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <SelectField
                label="When is it paid?"
                value={when}
                onChange={setWhen}
                options={WHEN}
              />
              <NumberField
                label="Basic pay"
                prefix="₹"
                hint="A month"
                {...basic.props}
              />
              <NumberField label="IDA or DA" suffix="%" {...ida.props} />
              <NumberField
                label="Earned leave"
                suffix="days"
                {...earned.props}
              />
              {isLeaving && (
                <NumberField
                  label="Half-pay leave"
                  suffix="days"
                  hint="If your rules pay it out"
                  {...half.props}
                />
              )}
              <NumberField
                label="Most days paid in all"
                suffix="days"
                {...most.props}
              />
              {isLeaving && (
                <>
                  <NumberField
                    label="Completed years of service"
                    suffix="years"
                    {...years.props}
                  />
                  <NumberField
                    label="Average pay, ten months (optional)"
                    prefix="₹"
                    hint="Basic and IDA. Blank: today's pay"
                    {...average.props}
                  />
                  <NumberField
                    label="Tax-free leave pay used before"
                    prefix="₹"
                    hint="From any earlier employer"
                    {...claimed.props}
                  />
                </>
              )}
            </div>
            <FigureActions onClear={clear} />
          </>
        }
        results={
          paid ? (
            <>
              <ResultHero
                label="Leave encashment"
                value={rupees(paid.amount)}
                note={`${rupees(taxFree)} free of income tax, ${rupees(paid.amount - taxFree)} taxed`}
              />
              <ResultRows
                rows={[
                  {
                    label: `Earned leave, ${formatNumber(paid.earnedDays, 1)} days`,
                    value: rupees(paid.forEarned),
                  },
                  ...(isLeaving
                    ? [
                        {
                          label: `Half-pay leave, ${formatNumber(paid.halfDays, 1)} days`,
                          value: rupees(paid.forHalf),
                        },
                      ]
                    : []),
                  { label: "Tax-free", value: rupees(taxFree), strong: true },
                  {
                    label: "Taxed as salary",
                    value: rupees(paid.amount - taxFree),
                    strong: true,
                  },
                ]}
              />
              <CheckList checks={checks} />
            </>
          ) : (
            <ResultEmpty>Enter pay, leave and years of service</ResultEmpty>
          )
        }
      />
      {paid && (
        <Working
          steps={[
            {
              label: "A month's pay = basic pay + IDA",
              sum: `${rupees(basic.number!)} + ${formatNumber(ida.number ?? 0, 1)}%`,
              result: rupees(pay!),
            },
            {
              label: `A day's pay = a month ÷ ${MONTH_DAYS}`,
              sum: `${rupees(pay!)} ÷ ${MONTH_DAYS}`,
              result: rupees(paid.day),
            },
            {
              label: "Earned leave = days × a day's pay",
              sum: `${formatNumber(paid.earnedDays, 1)} × ${rupees(paid.day)}`,
              result: rupees(paid.forEarned),
            },
          ]}
        />
      )}
      {free && (
        <FigureTable
          caption="Tax-free: the lowest of four"
          head={["Limit", "Amount"]}
          rows={[
            [
              "Earned leave, up to 30 days for each year",
              rupees(free.limits.leave),
            ],
            ["Ten months of average pay", rupees(free.limits.months)],
            [
              "₹25 lakh, less what was used before",
              rupees(free.limits.notified),
            ],
            ["Paid for earned leave", rupees(free.limits.received)],
          ]}
          note="For staff of PSUs and private firms. Central and State Government employees pay no tax on earned leave paid at retirement."
        />
      )}
    </div>
  );
};

export default LeaveEncashmentCalculator;
