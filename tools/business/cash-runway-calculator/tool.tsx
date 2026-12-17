"use client";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { addMonths, parseDay, todayIso, toIsoDate } from "@/lib/dates";
import { formatMoney, formatNumber, formatRupees } from "@/lib/money";
import { useHydrated } from "@/lib/use-hydrated";

import { calculateRunway, cutNeeded, MAX_MONTHS } from "./logic";

const EXAMPLE = {
  cash: "9,00,000",
  income: "2,50,000",
  expenses: "3,70,000",
  growth: "0",
  oneOff: "",
  oneOffMonth: "3",
  target: "12",
};

/** Rows shown in the month-by-month table. */
const TABLE_MONTHS = 36;

/** Formats rupees without paise. */
const whole = (value: number): string => formatMoney(Math.round(value));

/** Names a month counted from this one, e.g. "Aug 2027"; month 1 is the current month. */
const monthName = (month: number): string => {
  const first = parseDay(`${todayIso().slice(0, 7)}-01`) ?? 0;
  const iso = toIsoDate(addMonths(first, month - 1));
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
};

/** Cash runway calculator UI: how many months the bank balance lasts, and what would stretch it. */
const CashRunwayCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, {
    growth: "0",
    oneOffMonth: "3",
    target: "12",
  });
  // The server doesn't know the visitor's date, so month names wait for the browser.
  const hydrated = useHydrated();

  const cash = figure("cash");
  const income = figure("income");
  const expenses = figure("expenses");
  const growth = figure("growth", { min: -100, max: 100 });
  const oneOff = figure("oneOff");
  const oneOffMonth = figure("oneOffMonth", {
    min: 1,
    max: MAX_MONTHS,
    integer: true,
  });
  const target = figure("target", { min: 1, max: MAX_MONTHS, integer: true });

  const input =
    cash.number !== undefined &&
    expenses.number !== undefined &&
    [income, growth, oneOff, oneOffMonth].every((item) => !item.error)
      ? {
          cash: cash.number,
          income: income.number ?? 0,
          expenses: expenses.number,
          growth: growth.number ?? 0,
          oneOff: oneOff.number ?? 0,
          oneOffMonth: oneOffMonth.number ?? 1,
        }
      : undefined;
  const result = input && calculateRunway(input);
  const cut =
    input && target.number !== undefined
      ? cutNeeded(input, target.number)
      : undefined;
  const months = result?.months;
  // Rounding down: calling 7.96 months "8" would promise time that isn't there.
  const shown =
    months === undefined
      ? undefined
      : formatNumber(Math.floor(months * 10 + 1e-9) / 10, 1);
  const steady = input && input.growth === 0 && input.oneOff === 0;

  return (
    <div className="space-y-8">
      <CalculatorLayout
        inputs={
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Money in the bank today"
                prefix="₹"
                hint="Leave out GST you have collected and owe"
                {...cash.props}
              />
              <NumberField
                label="Money coming in each month"
                prefix="₹"
                hint="What you collect, not what you bill"
                {...income.props}
              />
              <NumberField
                label="Money going out each month"
                prefix="₹"
                hint="Rent, salaries, stock, EMIs, your own drawings"
                {...expenses.props}
              />
              <NumberField
                label="Monthly change in money coming in"
                suffix="%"
                allowNegative
                hint="Use a minus sign if it is falling"
                {...growth.props}
              />
              <NumberField
                label="One big payment ahead"
                prefix="₹"
                hint="Optional: advance tax, bonus, a machine"
                {...oneOff.props}
              />
              <NumberField
                label="Due in month"
                hint="1 is this month"
                {...oneOffMonth.props}
              />
              <NumberField
                label="Months you want it to last"
                {...target.props}
              />
            </div>
            <FigureActions onClear={clear} />
          </>
        }
        results={
          result && input ? (
            <>
              {months === undefined ? (
                <ResultHero
                  label="Your cash"
                  value="Doesn't run out"
                  tone="good"
                  note="At these figures it lasts more than ten years"
                />
              ) : (
                <ResultHero
                  label="Your cash lasts"
                  value={`${shown} ${shown === "1" ? "month" : "months"}`}
                  tone={months < 3 ? "bad" : "default"}
                  note={
                    hydrated
                      ? `It runs out in ${monthName(Math.floor(months) + 1)}`
                      : undefined
                  }
                />
              )}
              <ResultRows
                rows={[
                  {
                    label:
                      result.burn > 0
                        ? "Shortfall in the first month"
                        : "Surplus in the first month",
                    value: whole(Math.abs(result.burn)),
                  },
                  ...(cut === undefined
                    ? []
                    : [
                        {
                          label: `To last ${formatNumber(target.number ?? 0)} months, spend less by`,
                          value: cut > 0 ? `${whole(cut)} a month` : "Nothing",
                          strong: true,
                        },
                      ]),
                ]}
              />
              <CopyButton
                value={[
                  months === undefined
                    ? "Cash doesn't run out in ten years"
                    : `Cash lasts: ${shown} months`,
                  `Money in the bank: ${whole(input.cash)}`,
                  `Coming in: ${whole(input.income)} a month`,
                  `Going out: ${whole(input.expenses)} a month`,
                ].join("\n")}
                label="Copy results"
              />
            </>
          ) : (
            <ResultEmpty>Enter your bank balance and monthly costs</ResultEmpty>
          )
        }
        working={
          steady &&
          months !== undefined && (
            <Working
              steps={[
                {
                  label: "Shortfall each month",
                  sum: `${formatRupees(input.expenses)} − ${formatRupees(input.income)}`,
                  result: formatRupees(result?.burn ?? 0),
                },
                {
                  label: "Months the cash covers",
                  sum: `${formatRupees(input.cash)} ÷ ${formatRupees(result?.burn ?? 0)}`,
                  result: formatNumber(months, 2),
                },
              ]}
            />
          )
        }
      />
      {result && (
        <FigureTable
          caption="Month by month"
          head={["Month", "Left at the end", "Coming in", "Going out"]}
          rows={result.path
            .slice(0, TABLE_MONTHS)
            .map((row) => [
              hydrated ? monthName(row.month) : `Month ${row.month}`,
              whole(row.balance),
              whole(row.income),
              whole(row.spending),
            ])}
          note="Each month is counted in full, starting with this one."
        />
      )}
    </div>
  );
};

export default CashRunwayCalculator;
