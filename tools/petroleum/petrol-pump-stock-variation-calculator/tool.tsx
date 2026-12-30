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
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber as formatLocal } from "@/lib/money";

import { checkStock, PRODUCTS, STOCK_PERCENT, YEARLY_LIMIT } from "./logic";

/** Writes litres with Indian grouping. */
const litres = (value: number) => `${formatLocal(value, 0, "en-IN")} L`;

const VERDICTS = {
  within: "Within the limits of the guidelines",
  short: "More is missing than the guidelines allow",
  over: "More is in the tank than the guidelines allow",
} as const;

/** Compares book stock with dip stock at a petrol pump and applies the limits of the dealer guidelines. */
const PetrolPumpStockVariationCalculator = () => {
  const [product, setProduct] = useState<"ms" | "hsd">("ms");
  const { figure, clear } = useFigures(
    {
      opening: "9240",
      receipts: "36000",
      metered: "34585",
      returned: "150",
      closing: "10530",
      days: "30",
      shrinkage: "0",
    },
    { shrinkage: "0" },
    "en-IN",
  );
  const volume = { max: 1e8 };
  const opening = figure("opening", volume);
  const receipts = figure("receipts", volume);
  const metered = figure("metered", volume);
  const returned = figure("returned", volume);
  const closing = figure("closing", volume);
  const days = figure("days", { exclusiveMin: true, max: 366 });
  const shrinkage = figure("shrinkage", { max: 5 });
  const { rates } = PRODUCTS.find(({ value }) => value === product)!;
  const isTooMuch =
    returned.number !== undefined &&
    metered.number !== undefined &&
    returned.number > metered.number;
  const hasError = [receipts, returned, shrinkage].some(({ error }) => error);
  const result =
    !hasError &&
    !isTooMuch &&
    opening.number !== undefined &&
    metered.number !== undefined &&
    closing.number !== undefined &&
    days.number
      ? checkStock({
          opening: opening.number,
          receipts: receipts.number ?? 0,
          metered: metered.number,
          returned: returned.number ?? 0,
          closing: closing.number,
          days: days.number,
          shrinkage: shrinkage.number ?? 0,
          rates,
        })
      : undefined;
  const isShort = result && result.variation < 0;

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Product"
            options={PRODUCTS}
            value={product}
            onChange={setProduct}
          />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="Opening stock by dip"
              suffix="litres"
              {...opening.props}
            />
            <NumberField
              label="Received since then"
              suffix="litres"
              {...receipts.props}
            />
            <NumberField
              label="Sales by the meters"
              suffix="litres"
              hint="All nozzles of this product"
              {...metered.props}
            />
            <NumberField
              label="Testing, poured back"
              suffix="litres"
              hint="As in the stock register"
              {...returned.props}
              error={
                returned.props.error ??
                (isTooMuch ? "More than the meters show" : undefined)
              }
            />
            <NumberField
              label="Closing stock by dip"
              suffix="litres"
              hint="Without water"
              {...closing.props}
            />
            <NumberField label="Days between" suffix="days" {...days.props} />
            <NumberField
              label="Shrinkage or temperature allowance"
              suffix="%"
              hint="0 unless your invoices show one"
              {...shrinkage.props}
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label={isShort ? "Missing" : "More than the book"}
              value={litres(Math.abs(result.variation))}
              note={VERDICTS[result.verdict]}
              tone={result.verdict === "within" ? "good" : "bad"}
            />
            <ResultRows
              rows={[
                { label: "Stock by the book", value: litres(result.book) },
                { label: "Stock by dip", value: litres(closing.number!) },
                {
                  label: `${STOCK_PERCENT}% of the stock by dip`,
                  value: litres(result.tolerance),
                },
                {
                  label: "Handling loss on sales",
                  value: litres(result.handling),
                },
                {
                  label: "May be missing, together",
                  value: litres(-result.least),
                  strong: true,
                },
                {
                  label: "May be over",
                  value: litres(result.most),
                  strong: true,
                },
                {
                  label: "Variation for sales",
                  value: result.sold
                    ? `${formatLocal((result.variation / result.sold) * 100, 2)}%`
                    : "–",
                },
              ]}
            />
            <p className="text-xs leading-relaxed text-muted">
              Limits of the Marketing Discipline Guidelines 2024 for IOCL, BPCL
              and HPCL. The field officer&apos;s record decides, not this page.
            </p>
          </>
        ) : (
          <ResultEmpty>Enter the stock, the receipts and the sales</ResultEmpty>
        )
      }
      working={
        result && (
          <Working
            steps={[
              {
                label: "Sold = meters − testing",
                sum: `${litres(metered.number!)} − ${litres(returned.number ?? 0)}`,
                result: litres(result.sold),
              },
              {
                label: "Book = opening + received − shrinkage − sold",
                sum: `${litres(opening.number!)} + ${litres(receipts.number ?? 0)} − ${litres(result.shrunk)} − ${litres(result.sold)}`,
                result: litres(result.book),
              },
              {
                label: `Handling loss: ${rates[0]}% up to ${YEARLY_LIMIT} KL a year, ${rates[1]}% beyond`,
                sum: `${litres(result.sold)} sold in ${formatLocal(days.number!)} days; first rate up to ${litres(result.limit)}`,
                result: litres(result.handling),
              },
              {
                label: "Variation = dip − book",
                sum: `${litres(closing.number!)} − ${litres(result.book)}`,
                result: litres(result.variation),
              },
            ]}
          />
        )
      }
    />
  );
};

export default PetrolPumpStockVariationCalculator;
