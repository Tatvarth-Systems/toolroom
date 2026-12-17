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
import { SelectField } from "@/components/ui/select-field";
import { GST_RATES } from "@/lib/gst";
import { formatNumber, formatPercent, formatRupees } from "@/lib/money";

import { calculateSeller } from "./logic";

const GST_OPTIONS = GST_RATES.map((rate) => ({
  value: String(rate),
  label: rate === 0 ? "No GST" : `${rate}%`,
}));

const EXAMPLE = {
  price: "1,050",
  productCost: "450",
  packing: "20",
  percentFees: "17",
  fixedFee: "25",
  shipping: "70",
  ads: "60",
  returnRate: "15",
  returnShipping: "90",
  damaged: "20",
  orders: "300",
};

/** Online seller profit calculator UI: profit per order after marketplace fees, shipping, ads and returns. */
const OnlineSellerProfitCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE);
  const [gst, setGst] = useState("5");
  const [claimsGst, setClaimsGst] = useState(true);

  const price = figure("price", { exclusiveMin: true });
  const productCost = figure("productCost");
  const packing = figure("packing");
  const percentFees = figure("percentFees", { max: 100 });
  const fixedFee = figure("fixedFee");
  const shipping = figure("shipping");
  const ads = figure("ads");
  const returnRate = figure("returnRate", { max: 100 });
  const returnShipping = figure("returnShipping");
  const damaged = figure("damaged", { max: 100 });
  const orders = figure("orders");

  const optional = [
    packing,
    percentFees,
    fixedFee,
    shipping,
    ads,
    returnRate,
    returnShipping,
    damaged,
  ];
  const result =
    price.number !== undefined &&
    productCost.number !== undefined &&
    optional.every((item) => !item.error)
      ? calculateSeller({
          price: price.number,
          gstRate: Number(gst),
          productCost: productCost.number,
          packing: packing.number ?? 0,
          percentFees: percentFees.number ?? 0,
          fixedFee: fixedFee.number ?? 0,
          shipping: shipping.number ?? 0,
          ads: ads.number ?? 0,
          returnRate: returnRate.number ?? 0,
          returnShipping: returnShipping.number ?? 0,
          damaged: damaged.number ?? 0,
          claimsGst,
        })
      : undefined;
  const per = result?.perOrder;

  const rows =
    result && per
      ? [
          { label: "Sales before GST", value: formatRupees(per.sales) },
          { label: "Product", value: `− ${formatRupees(per.product)}` },
          { label: "Marketplace fees", value: `− ${formatRupees(per.fees)}` },
          {
            label: "Shipping and packing",
            value: `− ${formatRupees(per.shipping + per.packing)}`,
          },
          { label: "Ads", value: `− ${formatRupees(per.ads)}` },
          {
            label: "Returns",
            value: `− ${formatRupees(per.returns)}`,
          },
          {
            label: per.profit < 0 ? "Loss per order" : "Profit per order",
            value: formatRupees(Math.abs(per.profit)),
            strong: true,
          },
          ...(orders.number
            ? [
                {
                  label: `${per.profit < 0 ? "Loss" : "Profit"} on ${formatNumber(orders.number)} orders`,
                  value: formatRupees(Math.abs(per.profit * orders.number)),
                  strong: true,
                },
              ]
            : []),
          {
            label: "Lowest price without a loss",
            value:
              result.breakEvenPrice === undefined
                ? "–"
                : formatRupees(result.breakEvenPrice),
          },
        ]
      : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Selling price"
              prefix="₹"
              hint="What the customer pays, with GST"
              {...price.props}
            />
            <SelectField
              label="GST on the product"
              value={gst}
              onChange={setGst}
              options={GST_OPTIONS}
            />
            <NumberField
              label="Product cost"
              prefix="₹"
              hint={claimsGst ? "Before GST" : "With the GST you paid"}
              {...productCost.props}
            />
            <NumberField label="Packing" prefix="₹" {...packing.props} />
          </div>
          <fieldset className="space-y-4">
            <legend className="font-medium">
              Marketplace and courier fees
            </legend>
            <p className="text-sm text-muted">
              Copy these from your seller panel or rate card, before GST.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Commission and payment fee"
                suffix="%"
                hint="Share of the selling price"
                {...percentFees.props}
              />
              <NumberField
                label="Fixed or closing fee"
                prefix="₹"
                {...fixedFee.props}
              />
              <NumberField
                label="Shipping to the customer"
                prefix="₹"
                {...shipping.props}
              />
              <NumberField
                label="Ads per order"
                prefix="₹"
                hint="Monthly ad spend ÷ monthly orders"
                {...ads.props}
              />
            </div>
          </fieldset>
          <fieldset className="space-y-4">
            <legend className="font-medium">Returns</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Orders that come back"
                suffix="%"
                hint="Returned or refused at the door"
                {...returnRate.props}
              />
              <NumberField
                label="Return shipping"
                prefix="₹"
                {...returnShipping.props}
              />
              <NumberField
                label="Returns you can't resell"
                suffix="%"
                {...damaged.props}
              />
              <NumberField
                label="Orders a month"
                hint="Optional"
                {...orders.props}
              />
            </div>
          </fieldset>
          <FigureActions onClear={clear}>
            <Checkbox
              label="I claim back the GST I pay"
              checked={claimsGst}
              onChange={(event) => setClaimsGst(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        result && per ? (
          <>
            <ResultHero
              label={
                per.profit < 0 ? "You lose on each order" : "You make per order"
              }
              value={formatRupees(Math.abs(per.profit))}
              tone={per.profit < 0 ? "bad" : "good"}
              note={
                result.margin === undefined
                  ? "Every order comes back at this return rate"
                  : `${formatPercent(Math.abs(result.margin), 1)} of sales before GST, averaged over delivered and returned orders`
              }
            />
            <ResultRows rows={rows} />
            <div className="space-y-2 rounded-card border border-border px-4 py-3">
              <h3 className="font-sans text-sm font-semibold tracking-normal">
                Paid to your bank for a delivered order
              </h3>
              <ResultRows
                rows={[
                  {
                    label: "Fees, fixed fee and shipping",
                    value: `− ${formatRupees(result.payout.fees)}`,
                  },
                  {
                    label: "18% GST on those",
                    value: `− ${formatRupees(result.payout.feeGst)}`,
                  },
                  {
                    label: "Tax held back (TCS and TDS)",
                    value: `− ${formatRupees(result.payout.tcs + result.payout.tds)}`,
                  },
                  {
                    label: "Payout, before ads",
                    value: formatRupees(result.payout.paid),
                    strong: true,
                  },
                ]}
              />
              <p className="text-xs leading-relaxed text-muted">
                This is not your profit. It still holds the GST you owe on the
                sale, and your product cost isn&apos;t taken off.
              </p>
            </div>
            <CopyButton
              value={rows.map((row) => `${row.label}: ${row.value}`).join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter your price and product cost</ResultEmpty>
        )
      }
      working={
        result &&
        per && (
          <Working
            steps={[
              {
                label: "Price without GST",
                sum: `${formatRupees(price.number ?? 0)} ÷ ${1 + Number(gst) / 100}`,
                result: formatRupees(result.net),
              },
              {
                label: "Average sale, after refunds on returned orders",
                sum: `${formatRupees(result.net)} × (1 − ${formatNumber(returnRate.number ?? 0)}%)`,
                result: formatRupees(per.sales),
              },
              {
                label: "All costs per order",
                sum: [
                  per.product,
                  per.fees,
                  per.shipping,
                  per.packing,
                  per.ads,
                  per.returns,
                ]
                  .map(formatRupees)
                  .join(" + "),
                result: formatRupees(per.sales - per.profit),
              },
              {
                label: per.profit < 0 ? "Loss per order" : "Profit per order",
                sum: `${formatRupees(per.sales)} − ${formatRupees(per.sales - per.profit)}`,
                result: formatRupees(per.profit),
              },
            ]}
          />
        )
      }
    />
  );
};

export default OnlineSellerProfitCalculator;
