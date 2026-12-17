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
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/money";

import { calculateReorder, type ReorderInput } from "./logic";

const BUFFERS = [
  { value: "days", label: "Extra days of stock" },
  { value: "worst", label: "Worst case so far" },
] as const;

const EXAMPLE = {
  daily: "12",
  leadDays: "7",
  seasonRise: "0",
  bufferDays: "4",
  maxDaily: "20",
  maxLeadDays: "10",
  stock: "180",
  coverDays: "30",
  packSize: "48",
};

/** Writes a count with the right word, e.g. "1 day" or "4 days". */
const days = (value: number): string =>
  `${formatNumber(value)} ${value === 1 ? "day" : "days"}`;

/** Reorder point calculator UI: when to place the next stock order and how much to order. */
const ReorderPointCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, { seasonRise: "0" });
  const [kind, setKind] = useState<ReorderInput["buffer"]["kind"]>("days");

  const daily = figure("daily", { exclusiveMin: true });
  const leadDays = figure("leadDays");
  const seasonRise = figure("seasonRise", { min: -100, max: 1000 });
  const bufferDays = figure("bufferDays");
  const maxDaily = figure("maxDaily");
  const maxLeadDays = figure("maxLeadDays");
  const stock = figure("stock");
  const coverDays = figure("coverDays");
  const packSize = figure("packSize", { min: 1, integer: true });

  /** Puts the buffer together, or gives nothing while its figures are missing or wrong. */
  const readBuffer = (): ReorderInput["buffer"] | undefined => {
    if (kind === "days") {
      return bufferDays.error
        ? undefined
        : { kind, days: bufferDays.number ?? 0 };
    }
    return maxDaily.number === undefined || maxLeadDays.number === undefined
      ? undefined
      : {
          kind,
          maxDaily: maxDaily.number,
          maxLeadDays: maxLeadDays.number,
        };
  };

  const buffer = readBuffer();
  const result =
    daily.number !== undefined &&
    leadDays.number !== undefined &&
    !seasonRise.error &&
    buffer
      ? calculateReorder({
          daily: daily.number,
          leadDays: leadDays.number,
          seasonRise: seasonRise.number ?? 0,
          buffer,
          stock: stock.number,
          coverDays: coverDays.number,
          packSize: packSize.number,
        })
      : undefined;
  const toOrder = result?.daysToOrder;
  const late =
    result?.daysLeft !== undefined && result.daysLeft < (leadDays.number ?? 0);

  /** Says what to do now, given the stock in hand. */
  const advice = (): string | undefined => {
    if (toOrder === undefined) return undefined;
    if (late) return "Order now. You may run out before the new stock arrives";
    const wait = Math.floor(toOrder + 1e-9);
    return wait <= 0 ? "Order today" : `Place the order in ${days(wait)}`;
  };

  const rows = result
    ? [
        {
          label: "Sold while you wait",
          value: `${formatNumber(result.duringLead)} units`,
        },
        {
          label: "Buffer stock",
          value: `${formatNumber(result.safetyStock)} units`,
        },
        ...(result.daysLeft === undefined
          ? []
          : [
              {
                label: "Present stock lasts",
                value: `${formatNumber(result.daysLeft, 1)} days`,
              },
            ]),
        ...(result.orderUnits === undefined
          ? []
          : [
              {
                label: "Order this much",
                value:
                  result.cartons === undefined
                    ? `${formatNumber(result.orderUnits)} units`
                    : `${formatNumber(result.orderUnits)} units (${formatNumber(result.cartons)} ${result.cartons === 1 ? "carton" : "cartons"})`,
                strong: true,
              },
            ]),
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Units sold on a usual day"
              hint="Last month's sales ÷ days open"
              {...daily.props}
            />
            <NumberField
              label="Delivery time"
              suffix="days"
              hint="From placing the order to stock on the shelf"
              {...leadDays.props}
            />
            <NumberField
              label="Season change in sales"
              suffix="%"
              allowNegative
              hint="For example 50 before Diwali, or −20 in a slow month"
              {...seasonRise.props}
            />
            <NumberField
              label="Units in stock now"
              hint="Optional. Add orders already on the way"
              {...stock.props}
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Buffer for surprises</p>
            <SegmentedControl
              label="Buffer for surprises"
              options={BUFFERS}
              value={kind}
              onChange={setKind}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {kind === "days" ? (
              <NumberField
                label="Extra days to keep"
                suffix="days"
                {...bufferDays.props}
              />
            ) : (
              <>
                <NumberField label="Most sold in a day" {...maxDaily.props} />
                <NumberField
                  label="Slowest delivery"
                  suffix="days"
                  {...maxLeadDays.props}
                />
              </>
            )}
            <NumberField
              label="One order should last"
              suffix="days"
              hint="Optional"
              {...coverDays.props}
            />
            <NumberField
              label="Units in a carton"
              hint="Optional, if the supplier sells full cartons"
              {...packSize.props}
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label="Reorder when stock falls to"
              value={`${formatNumber(result.reorderPoint)} units`}
              note={advice()}
              tone={late ? "bad" : "default"}
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `Reorder point: ${formatNumber(result.reorderPoint)} units`,
                ...rows.map((row) => `${row.label}: ${row.value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter your daily sales and delivery time</ResultEmpty>
        )
      }
      working={
        result && (
          <Working
            steps={[
              {
                label: "Units sold while the order is on its way",
                sum: `${formatNumber(result.daily)} a day × ${days(leadDays.number ?? 0)}`,
                result: formatNumber(result.duringLead),
              },
              buffer?.kind === "worst"
                ? {
                    label: "Buffer: worst case less the usual",
                    sum: `${formatNumber(buffer.maxDaily * (1 + (seasonRise.number ?? 0) / 100))} × ${formatNumber(buffer.maxLeadDays)} − ${formatNumber(result.duringLead)}`,
                    result: formatNumber(result.safetyStock),
                  }
                : {
                    label: "Buffer",
                    sum: `${formatNumber(result.daily)} a day × ${days(bufferDays.number ?? 0)}`,
                    result: formatNumber(result.safetyStock),
                  },
              {
                label: "Reorder point",
                sum: `${formatNumber(result.duringLead)} + ${formatNumber(result.safetyStock)}`,
                result: formatNumber(result.reorderPoint),
              },
            ]}
          />
        )
      }
    />
  );
};

export default ReorderPointCalculator;
