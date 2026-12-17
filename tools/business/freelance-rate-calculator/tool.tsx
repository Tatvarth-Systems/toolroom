"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { formatMoney, formatNumber, formatRupees, roundTo } from "@/lib/money";

import { calculateRate, GST_LIMIT, SERVICE_GST } from "./logic";

const EXAMPLE = {
  takeHome: "80,000",
  yearlyCosts: "1,20,000",
  taxRate: "10",
  cushion: "10",
  weeksOff: "6",
  daysPerWeek: "5",
  hoursPerDay: "5",
  projectHours: "40",
  dollar: "",
};

/** Formats rupees without paise, since nobody quotes a rate to the paisa. */
const whole = (value: number): string => formatMoney(Math.round(value));

/** Freelance rate calculator UI: works back from monthly take-home pay to an hourly, daily and project rate. */
const FreelanceRateCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, {
    weeksOff: "6",
    daysPerWeek: "5",
    hoursPerDay: "5",
  });
  const [gst, setGst] = useState(false);

  const takeHome = figure("takeHome", { exclusiveMin: true });
  const yearlyCosts = figure("yearlyCosts");
  const taxRate = figure("taxRate", { max: 60 });
  const cushion = figure("cushion", { max: 200 });
  const weeksOff = figure("weeksOff", { max: 51 });
  const daysPerWeek = figure("daysPerWeek", { exclusiveMin: true, max: 7 });
  const hoursPerDay = figure("hoursPerDay", { exclusiveMin: true, max: 24 });
  const projectHours = figure("projectHours");
  const dollar = figure("dollar", { exclusiveMin: true });

  const valid = [yearlyCosts, taxRate, cushion, weeksOff].every(
    (item) => !item.error,
  );
  const result =
    valid &&
    takeHome.number !== undefined &&
    daysPerWeek.number !== undefined &&
    hoursPerDay.number !== undefined
      ? calculateRate({
          takeHome: takeHome.number,
          yearlyCosts: yearlyCosts.number ?? 0,
          taxRate: taxRate.number ?? 0,
          cushion: cushion.number ?? 0,
          weeksOff: weeksOff.number ?? 0,
          daysPerWeek: daysPerWeek.number,
          hoursPerDay: hoursPerDay.number,
        })
      : undefined;
  const project =
    result && projectHours.number
      ? result.hourly * projectHours.number
      : undefined;
  const withGst = 1 + SERVICE_GST / 100;

  const rows = result
    ? [
        { label: "Day rate", value: whole(result.daily) },
        ...(project === undefined
          ? []
          : [
              {
                label: `Project of ${formatNumber(projectHours.number ?? 0)} hours`,
                value: whole(project),
                strong: true,
              },
            ]),
        ...(gst
          ? [
              {
                label: "Hourly rate with 18% GST",
                value: whole(result.hourly * withGst),
              },
              ...(project === undefined
                ? []
                : [
                    {
                      label: "Project with 18% GST",
                      value: whole(project * withGst),
                    },
                  ]),
            ]
          : []),
        ...(dollar.number
          ? [
              {
                label: "Hourly rate in dollars",
                value: formatMoney(
                  roundTo(result.hourly / dollar.number),
                  "USD",
                ),
              },
            ]
          : []),
        { label: "To bill each month", value: whole(result.monthly) },
        { label: "To bill each year", value: whole(result.billing) },
        {
          label: "Hours you can bill in a year",
          value: formatNumber(result.hours, 1),
        },
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Take-home pay you want a month"
              prefix="₹"
              hint="After tax and work costs"
              {...takeHome.props}
            />
            <NumberField
              label="Work costs a year"
              prefix="₹"
              hint="Laptop, software, internet, health cover, accountant"
              {...yearlyCosts.props}
            />
            <NumberField
              label="Income tax"
              suffix="%"
              hint="Your guess, as a share of profit"
              {...taxRate.props}
            />
            <NumberField
              label="Cushion"
              suffix="%"
              hint="For slow months and late payers"
              {...cushion.props}
            />
            <NumberField
              label="Weeks off a year"
              hint="Holidays, festivals, sick days"
              {...weeksOff.props}
            />
            <NumberField label="Days you work a week" {...daysPerWeek.props} />
            <NumberField
              label="Paid hours a day"
              hint="Hours a client is billed for, not calls, quotes or learning"
              {...hoursPerDay.props}
            />
            <NumberField
              label="Project length"
              suffix="hours"
              hint="Optional, for a fixed price"
              {...projectHours.props}
            />
            <NumberField
              label="₹ for 1 US dollar"
              hint="Optional, for clients abroad"
              {...dollar.props}
            />
          </div>
          <FigureActions onClear={clear}>
            <Checkbox
              label="I charge 18% GST"
              checked={gst}
              onChange={(event) => setGst(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label="Charge at least"
              value={`${whole(result.hourly)} an hour`}
              note={`or ${whole(result.daily)} a day${gst ? ", plus GST" : ""}`}
            />
            <ResultRows rows={rows} />
            {result.billing > GST_LIMIT && !gst && (
              <p className="text-sm leading-relaxed text-muted">
                This is over ₹20 lakh a year. Above that, most freelancers have
                to register for GST, or above ₹10 lakh in a few states.
              </p>
            )}
            <CopyButton
              value={[
                `Hourly rate: ${whole(result.hourly)}`,
                ...rows.map((row) => `${row.label}: ${row.value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            Enter the pay you want and your working time
          </ResultEmpty>
        )
      }
      working={
        result && (
          <Working
            steps={[
              {
                label: "Take-home pay for a year",
                sum: `${formatRupees(takeHome.number ?? 0)} × 12`,
                result: whole(result.yearlyTakeHome),
              },
              {
                label: "Add income tax",
                sum: `${whole(result.yearlyTakeHome)} ÷ (1 − ${formatNumber(taxRate.number ?? 0)}%)`,
                result: whole(result.yearlyTakeHome + result.tax),
              },
              {
                label: "Add work costs and the cushion",
                sum: `(${whole(result.yearlyTakeHome + result.tax)} + ${whole(yearlyCosts.number ?? 0)}) + ${formatNumber(cushion.number ?? 0)}%`,
                result: whole(result.billing),
              },
              {
                label: "Hours you can bill",
                sum: `(52 − ${formatNumber(weeksOff.number ?? 0)}) weeks × ${formatNumber(daysPerWeek.number ?? 0)} days × ${formatNumber(hoursPerDay.number ?? 0)} hours`,
                result: formatNumber(result.hours, 1),
              },
              {
                label: "Hourly rate",
                sum: `${whole(result.billing)} ÷ ${formatNumber(result.hours, 1)}`,
                result: whole(result.hourly),
              },
            ]}
          />
        )
      }
    />
  );
};

export default FreelanceRateCalculator;
