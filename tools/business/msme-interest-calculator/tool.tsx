"use client";

import { useState } from "react";
import { CalendarCheck, Download, Eraser } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatDay, parseDay, todayIso, toIsoDate } from "@/lib/dates";
import { downloadText } from "@/lib/download";
import {
  formatMoney,
  formatNumber,
  formatPercent,
  readNumber,
  roundTo,
} from "@/lib/money";

import { BANK_RATES_CHECKED_ON, CURRENT_BANK_RATE } from "./bank-rates";
import {
  calculateMsmeInterest,
  coveredByRateList,
  findDueDay,
  FIRST_RATE_DAY,
  MAX_AGREED_DAYS,
  RATE_MULTIPLE,
  type InterestPeriod,
  type MsmeResult,
} from "./logic";

const AGREEMENTS = [
  { value: "none", label: "Nothing in writing" },
  { value: "written", label: "Agreed in writing" },
] as const;

const RATE_MODES = [
  { value: "history", label: "RBI rate as it changed" },
  { value: "single", label: "One rate throughout" },
] as const;

const EXAMPLE = {
  amount: "250000",
  acceptedOn: "2026-06-01",
  agreedDays: "45",
  paidOn: "2026-12-15",
  bankRate: String(CURRENT_BANK_RATE),
};
const BLANK = { ...EXAMPLE, amount: "", acceptedOn: "", paidOn: "" };

/** Formats rupees to the paisa, always with two decimals so columns line up. */
const rupees = (value: number): string =>
  formatMoney(roundTo(value), "INR", { fixed: true });

/** Turns the month-by-month schedule into a CSV file's text. */
const scheduleToCsv = (periods: readonly InterestPeriod[]): string =>
  [
    "From,To,Days,Yearly rate %,Opening balance,Interest,Closing balance",
    ...periods.map((period) =>
      [
        toIsoDate(period.from),
        toIsoDate(period.to),
        period.days,
        roundTo(period.annualRate, 4),
        roundTo(period.opening),
        roundTo(period.interest),
        roundTo(period.closing),
      ].join(","),
    ),
  ].join("\r\n");

/** Month-by-month table showing interest being added to the balance at each rest. */
const Schedule = ({ periods }: { periods: readonly InterestPeriod[] }) => (
  <section
    aria-label="How this was worked out"
    className="rounded-card border border-border bg-surface"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-border-strong px-4 py-2">
      <h3 className="font-sans text-sm font-semibold tracking-normal">
        Month by month
      </h3>
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          downloadText(scheduleToCsv(periods), "msme-interest.csv", "text/csv")
        }
      >
        <Download aria-hidden="true" />
        CSV
      </Button>
    </div>
    <div
      className="max-h-96 overflow-auto"
      tabIndex={0}
      role="region"
      aria-label="Interest for each month"
    >
      <table className="w-full text-right font-mono text-[13px] whitespace-nowrap tabular-nums">
        <thead className="sticky top-0 bg-surface text-xs text-muted">
          <tr>
            {["From", "Days", "Rate", "Interest", "Balance"].map(
              (heading, index) => (
                <th
                  key={heading}
                  scope="col"
                  className={`px-3 py-2 font-medium ${index === 0 ? "text-left" : ""}`}
                >
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-dashed divide-border">
          {periods.map((period) => (
            <tr key={period.from}>
              <td className="px-3 py-1.5 text-left">
                {formatDay(period.from)}
              </td>
              <td className="px-3 py-1.5">{period.days}</td>
              <td className="px-3 py-1.5">
                {formatPercent(period.annualRate)}
              </td>
              <td className="px-3 py-1.5">{rupees(period.interest)}</td>
              <td className="px-3 py-1.5">{rupees(period.closing)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <p className="border-t border-dashed border-border-strong px-4 py-2.5 text-xs leading-relaxed text-muted">
      Interest is added to the balance every month. In a month when RBI changed
      the rate, the figure shown is the average over its days.
    </p>
  </section>
);

/** Describes the yearly rate charged: one figure, or the range when RBI's rate moved. */
const rateText = ({ lowestRate, highestRate }: MsmeResult): string =>
  lowestRate === highestRate
    ? formatPercent(lowestRate)
    : `${formatPercent(lowestRate)} to ${formatPercent(highestRate)}`;

/** MSME interest calculator UI: works out delayed payment interest under the MSMED Act. */
const MsmeInterestCalculator = () => {
  const [agreement, setAgreement] = useState<"none" | "written">("none");
  const [rateMode, setRateMode] = useState<"history" | "single">("history");
  const [fields, setFields] = useState(EXAMPLE);

  /** Returns a change handler for one field. */
  const set = (key: keyof typeof fields) => (value: string) =>
    setFields((current) => ({ ...current, [key]: value }));

  const amount = readNumber(fields.amount, { exclusiveMin: true });
  const agreedDays = readNumber(fields.agreedDays, { integer: true });
  const bankRate = readNumber(fields.bankRate, { max: 30 });
  const acceptedOn = parseDay(fields.acceptedOn);
  const paidOn = parseDay(fields.paidOn);

  const days = agreement === "written" ? agreedDays.value : undefined;
  const daysReady = agreement === "none" || days !== undefined;
  const paidTooEarly =
    acceptedOn !== undefined && paidOn !== undefined && paidOn < acceptedOn;
  const tooOld =
    rateMode === "history" &&
    acceptedOn !== undefined &&
    daysReady &&
    !coveredByRateList(findDueDay(acceptedOn, days));
  const rateReady = rateMode === "history" || bankRate.value !== undefined;

  const result =
    amount.value !== undefined &&
    acceptedOn !== undefined &&
    paidOn !== undefined &&
    daysReady &&
    rateReady &&
    !paidTooEarly &&
    !tooOld
      ? calculateMsmeInterest({
          amount: amount.value,
          acceptedOn,
          agreedDays: days,
          paidOn,
          bankRate: rateMode === "single" ? bankRate.value : undefined,
        })
      : undefined;
  const late = result !== undefined && result.daysLate > 0;

  const rows =
    result && amount.value !== undefined
      ? [
          { label: "Last day to pay", value: formatDay(result.dueDay) },
          { label: "Days late", value: formatNumber(result.daysLate) },
          ...(late
            ? [
                {
                  label: `Yearly rate (${RATE_MULTIPLE} × Bank Rate)`,
                  value: rateText(result),
                },
              ]
            : []),
          { label: "Invoice amount", value: rupees(amount.value) },
          { label: "Interest", value: rupees(result.interest) },
          {
            label: "Total now due",
            value: rupees(result.total),
            strong: true,
          },
        ]
      : undefined;

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Unpaid invoice amount"
              prefix="₹"
              value={fields.amount}
              onChange={set("amount")}
              error={amount.error}
              hint="The full bill, with GST"
            />
            <DateField
              label="Goods or work accepted on"
              value={fields.acceptedOn}
              onChange={set("acceptedOn")}
              hint="Usually the delivery date"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-sm font-medium">Payment terms</p>
            <SegmentedControl
              label="Payment terms"
              options={AGREEMENTS}
              value={agreement}
              onChange={setAgreement}
              className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto"
            />
            {agreement === "none" && (
              <p className="text-xs leading-relaxed text-muted">
                The law gives the buyer 15 days from acceptance.
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {agreement === "written" && (
              <NumberField
                label="Agreed credit period"
                suffix="days"
                value={fields.agreedDays}
                onChange={set("agreedDays")}
                error={agreedDays.error}
                hint={
                  days !== undefined && days > MAX_AGREED_DAYS
                    ? "Counted as 45 days, the most the law allows"
                    : "From the day of acceptance"
                }
              />
            )}
            <div className="space-y-1.5">
              <DateField
                label="Paid on, or work out up to"
                value={fields.paidOn}
                onChange={set("paidOn")}
                error={
                  paidTooEarly
                    ? "This is before the acceptance date"
                    : undefined
                }
              />
              <Button
                variant="ghost"
                size="sm"
                className="-ml-3"
                onClick={() => set("paidOn")(todayIso())}
              >
                <CalendarCheck aria-hidden="true" />
                Use today
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-sm font-medium">Which Bank Rate?</p>
            <SegmentedControl
              label="Which Bank Rate?"
              options={RATE_MODES}
              value={rateMode}
              onChange={setRateMode}
              className="grid w-full grid-cols-1 min-[26rem]:grid-cols-2 sm:inline-flex sm:w-auto"
            />
            <p
              className={`text-xs leading-relaxed ${tooOld ? "text-danger" : "text-muted"}`}
            >
              {tooOld
                ? `Our list of RBI rates starts on ${formatDay(FIRST_RATE_DAY)}. Choose "One rate throughout" for older invoices.`
                : `The Bank Rate is ${CURRENT_BANK_RATE}% as of ${formatDay(parseDay(BANK_RATES_CHECKED_ON)!)}, when we last checked RBI's site.`}
            </p>
          </div>

          {rateMode === "single" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="RBI Bank Rate"
                suffix="%"
                value={fields.bankRate}
                onChange={set("bankRate")}
                error={bankRate.error}
                hint="Before multiplying by three"
              />
            </div>
          )}

          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => setFields(BLANK)}>
              <Eraser aria-hidden="true" />
              Clear figures
            </Button>
          </div>
        </>
      }
      results={
        result && rows ? (
          <>
            <ResultHero
              label={late ? "Interest due to you" : "Interest"}
              value={late ? rupees(result.interest) : "None due"}
              note={
                late
                  ? `${formatNumber(result.daysLate)} ${result.daysLate === 1 ? "day" : "days"} late, counted from ${formatDay(result.dueDay + 1)}`
                  : `Interest starts if it is unpaid after ${formatDay(result.dueDay)}`
              }
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={rows.map((row) => `${row.label}: ${row.value}`).join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            Fill in the amount and dates to see interest
          </ResultEmpty>
        )
      }
      working={late && <Schedule periods={result.periods} />}
    />
  );
};

export default MsmeInterestCalculator;
