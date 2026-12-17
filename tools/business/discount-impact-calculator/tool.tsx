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
import { SelectField } from "@/components/ui/select-field";
import { GST_RATES } from "@/lib/gst";
import { formatNumber, formatPercent, formatRupees } from "@/lib/money";

import { calculateDiscount, type Offer } from "./logic";

const OFFERS = [
  { value: "percent", label: "% off" },
  { value: "amount", label: "₹ off" },
  { value: "free", label: "Buy some, get some" },
] as const;

const GST_OPTIONS = [
  { value: "0", label: "Price is before GST" },
  ...GST_RATES.filter((rate) => rate > 0).map((rate) => ({
    value: String(rate),
    label: `Price includes ${rate}% GST`,
  })),
];

const EXAMPLE = {
  price: "1,000",
  cost: "600",
  units: "120",
  percent: "10",
  amount: "100",
  buy: "2",
  free: "1",
};

/** Discount impact calculator UI: the extra sales an offer needs before it earns what full price does. */
const DiscountImpactCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, { buy: "2", free: "1" });
  const [kind, setKind] = useState<Offer["kind"]>("percent");
  const [gst, setGst] = useState("0");

  const price = figure("price", { exclusiveMin: true });
  const cost = figure("cost");
  const units = figure("units");
  const percent = figure("percent", { max: 100 });
  const amount = figure("amount", { max: price.number });
  const buy = figure("buy", { min: 1, integer: true });
  const free = figure("free", { integer: true });

  /** Puts the offer together once its own figures are in. */
  const readOffer = (): Offer | undefined => {
    if (kind === "percent" && percent.number !== undefined)
      return { kind, percent: percent.number };
    if (kind === "amount" && amount.number !== undefined)
      return { kind, amount: amount.number };
    if (
      kind === "free" &&
      buy.number !== undefined &&
      free.number !== undefined
    )
      return { kind, buy: buy.number, free: free.number };
    return undefined;
  };

  const offer = readOffer();
  const gstRate = Number(gst);
  const ready =
    price.number !== undefined && cost.number !== undefined && offer;
  const result = ready
    ? calculateDiscount({
        price: price.number ?? 0,
        cost: cost.number ?? 0,
        gstRate,
        offer,
        units: units.number,
      })
    : undefined;
  const extra = result?.extraPercent;

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Usual price per unit"
              prefix="₹"
              {...price.props}
            />
            <NumberField
              label="Cost per unit"
              prefix="₹"
              hint="Before GST, with packing and delivery"
              {...cost.props}
            />
            <SelectField
              label="GST in the price"
              value={gst}
              onChange={setGst}
              options={GST_OPTIONS}
            />
            <NumberField
              label="Units sold in a usual month"
              hint="Optional"
              {...units.props}
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">The offer</p>
            <SegmentedControl
              label="The offer"
              options={OFFERS}
              value={kind}
              onChange={setKind}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {kind === "percent" && (
              <NumberField label="Discount" suffix="%" {...percent.props} />
            )}
            {kind === "amount" && (
              <NumberField
                label="Amount off each unit"
                prefix="₹"
                {...amount.props}
              />
            )}
            {kind === "free" && (
              <>
                <NumberField label="Customer buys" {...buy.props} />
                <NumberField label="Gets free" {...free.props} />
              </>
            )}
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        result ? (
          <>
            {extra === undefined ? (
              <ResultHero
                label="With this offer"
                value="No profit left"
                tone="bad"
                note={`Each unit brings in ${formatRupees(result.netAfter)} before GST and costs ${formatRupees(cost.number ?? 0)}. Selling more can't make up for it.`}
              />
            ) : (
              <ResultHero
                label="Extra sales needed"
                value={formatPercent(extra, 1)}
                note={
                  result.unitsNeeded === undefined
                    ? "just to earn what you earn now"
                    : `${formatNumber(result.unitsNeeded)} units in place of ${formatNumber(units.number ?? 0)}, just to earn what you earn now`
                }
              />
            )}
            <ResultRows
              rows={[
                {
                  label:
                    kind === "free"
                      ? "Price per unit, on average"
                      : "Offer price",
                  value: formatRupees(result.offerPrice),
                },
                {
                  label: "Discount given",
                  value: formatPercent(result.discount),
                },
                {
                  label: "Profit per unit now",
                  value: formatRupees(result.profitBefore),
                },
                {
                  label: "Profit per unit on offer",
                  value: formatRupees(result.profitAfter),
                  strong: true,
                },
                {
                  label: "Margin now",
                  value: formatPercent(result.marginBefore),
                },
                {
                  label: "Margin on offer",
                  value:
                    result.marginAfter === undefined
                      ? "–"
                      : formatPercent(result.marginAfter),
                },
              ]}
            />
            <CopyButton
              value={[
                `Offer price: ${formatRupees(result.offerPrice)} (${formatPercent(result.discount)} off)`,
                `Profit per unit: ${formatRupees(result.profitBefore)} now, ${formatRupees(result.profitAfter)} on offer`,
                extra === undefined
                  ? "No amount of extra sales earns the same profit"
                  : `Extra sales needed: ${formatPercent(extra, 1)}`,
                ...(result.unitsNeeded === undefined
                  ? []
                  : [`Units needed: ${formatNumber(result.unitsNeeded)}`]),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : ready ? (
          <ResultHero
            label="Before any discount"
            value="No profit to start with"
            tone="bad"
            note="The usual price, without GST, doesn't cover the cost. Fix the price before planning an offer."
          />
        ) : (
          <ResultEmpty>Enter a price, a cost and an offer</ResultEmpty>
        )
      }
      working={
        result && (
          <Working
            steps={[
              ...(gstRate > 0
                ? [
                    {
                      label: "Offer price without GST",
                      sum: `${formatRupees(result.offerPrice)} ÷ ${1 + gstRate / 100}`,
                      result: formatRupees(result.netAfter),
                    },
                  ]
                : []),
              {
                label: "Profit per unit at the usual price",
                sum: `${formatRupees(result.netBefore)} − ${formatRupees(cost.number ?? 0)}`,
                result: formatRupees(result.profitBefore),
              },
              {
                label: "Profit per unit on offer",
                sum: `${formatRupees(result.netAfter)} − ${formatRupees(cost.number ?? 0)}`,
                result: formatRupees(result.profitAfter),
              },
              ...(extra === undefined
                ? []
                : [
                    {
                      label: "Extra sales for the same total profit",
                      sum: `${formatRupees(result.profitBefore)} ÷ ${formatRupees(result.profitAfter)} − 1`,
                      result: formatPercent(extra, 1),
                    },
                  ]),
            ]}
          />
        )
      }
    />
  );
};

export default DiscountImpactCalculator;
