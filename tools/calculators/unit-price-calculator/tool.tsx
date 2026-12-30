"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import {
  formatMoney,
  formatPercent,
  numberLocale,
  readNumber,
} from "@/lib/money";

import { AddRow, RowCard, useRows } from "../_kit/rows";
import { MEASURES, rankProducts, type Measure } from "./logic";

const KINDS = (Object.keys(MEASURES) as Measure[]).map((value) => ({
  value,
  label: MEASURES[value].label,
}));

const AMOUNT = { exclusiveMin: true, max: 1e9 };

type ProductRow = {
  name: string;
  price: string;
  size: string;
  unit: string;
  packs: string;
};
const BLANK: ProductRow = {
  name: "",
  price: "",
  size: "",
  unit: "",
  packs: "1",
};

/** Compares packs of different sizes by their price for the same amount. */
const UnitPriceCalculator = () => {
  const { currency, setCurrency, abroad, symbol, exact } = useCurrency();
  const [measure, setMeasure] = useState<Measure>("weight");
  const [per, setPer] = useState("kg");
  const products = useRows<ProductRow>(
    [
      {
        name: "Small pack",
        price: abroad ? "1.99" : "68",
        size: "250",
        unit: "g",
        packs: "1",
      },
      {
        name: "Large pack",
        price: abroad ? "6.49" : "240",
        size: "1",
        unit: "kg",
        packs: "1",
      },
      {
        name: "Offer of 3",
        price: abroad ? "5.25" : "195",
        size: "250",
        unit: "g",
        packs: "3",
      },
    ],
    BLANK,
    8,
  );
  const { units, per: pers } = MEASURES[measure];
  const base = pers.find(({ value }) => value === per) ?? pers[0];

  const read = products.rows.map((row, index) => {
    const price = readNumber(row.price, AMOUNT);
    const size = readNumber(row.size, AMOUNT);
    const packs = readNumber(row.packs, { min: 1, max: 1000, integer: true });
    const unit = units.find(({ value }) => value === row.unit) ?? units[0];
    return {
      name: row.name.trim() || `Item ${index + 1}`,
      unit,
      price,
      size,
      packs,
      product:
        price.value !== undefined && size.value !== undefined && !packs.error
          ? {
              price: price.value,
              size: size.value * unit.size,
              packs: packs.value ?? 1,
            }
          : undefined,
    };
  });
  const ready = read.flatMap(({ name, product }) =>
    product ? [{ name, product }] : [],
  );
  const ranked = rankProducts(ready.map(({ product }) => product));
  const [best] = ranked;
  /** Shows a price per unit; tiny ones, such as a sheet of tissue, keep more decimals. */
  const unitMoney = (unitPrice: number): string => {
    const value = unitPrice * base.size;
    return value >= 1
      ? exact(value)
      : `${symbol}${Number(value.toPrecision(3))}`;
  };
  const dearest = ranked[ranked.length - 1];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Sold by"
            options={KINDS}
            value={measure}
            onChange={(next) => {
              setMeasure(next);
              // A size in grams means nothing in pieces, so sizes start again.
              for (const { id } of products.rows)
                products.change(id, { size: "", unit: "" });
              setPer(MEASURES[next].per[next === "count" ? 0 : 1].value);
            }}
          />
          <ul className="space-y-3">
            {products.rows.map((row, index) => (
              <RowCard
                key={row.id}
                title={read[index].name}
                onRemove={
                  products.rows.length > 2
                    ? () => products.remove(row.id)
                    : undefined
                }
              >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <TextField
                    label="Name"
                    value={row.name}
                    maxLength={40}
                    onChange={(name) => products.change(row.id, { name })}
                  />
                  <NumberField
                    label="Price"
                    prefix={symbol}
                    value={row.price}
                    error={read[index].price.error}
                    onChange={(price) => products.change(row.id, { price })}
                  />
                  <Field
                    id={`unit-size-${row.id}`}
                    label="Pack size"
                    error={read[index].size.error}
                  >
                    <div className="flex gap-1.5">
                      <Input
                        id={`unit-size-${row.id}`}
                        value={row.size}
                        inputMode="decimal"
                        autoComplete="off"
                        aria-invalid={Boolean(read[index].size.error)}
                        onChange={(event) =>
                          products.change(row.id, { size: event.target.value })
                        }
                        className="min-w-0 flex-1 px-2 tabular-nums"
                      />
                      <Select
                        aria-label={`${read[index].name} size unit`}
                        value={read[index].unit.value}
                        onChange={(event) =>
                          products.change(row.id, { unit: event.target.value })
                        }
                        className="h-10 max-w-20 px-2 pr-5"
                      >
                        {units.map(({ value, label }) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </Field>
                  <NumberField
                    label="Packs for this price"
                    value={row.packs}
                    error={read[index].packs.error}
                    onChange={(packs) => products.change(row.id, { packs })}
                  />
                </div>
              </RowCard>
            ))}
          </ul>
          <AddRow disabled={products.full} onClick={() => products.add()}>
            Add an item
          </AddRow>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="unit-price-per" label="Show the price for">
              <Select
                id="unit-price-per"
                value={base.value}
                onChange={(event) => setPer(event.target.value)}
                className="h-10 w-full"
              >
                {pers.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions onClear={() => products.clear(2)} />
        </>
      }
      results={
        ranked.length > 1 ? (
          <>
            <ResultHero
              label="Best value"
              value={
                dearest.dearerBy < 0.005
                  ? "All the same"
                  : ready[best.index].name
              }
              note={`${unitMoney(best.unitPrice)} for ${/^\d/.test(base.label) ? base.label : `1 ${base.label}`}`}
              tone="good"
            />
            <ResultRows
              rows={ranked.map(({ index, unitPrice }) => ({
                label: ready[index].name,
                value: `${unitMoney(unitPrice)} / ${base.label}`,
                strong: index === best.index,
              }))}
            />
            <CopyButton
              value={ranked
                .map(
                  ({ index, unitPrice }) =>
                    `${ready[index].name}: ${unitMoney(unitPrice)} / ${base.label}`,
                )
                .join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter the price and size of two items</ResultEmpty>
        )
      }
      working={
        ranked.length > 1 && (
          <FigureTable
            caption="Cheapest first"
            head={[
              "Item",
              "You get",
              "Price",
              `Per ${base.label}`,
              "Costs more by",
            ]}
            rows={ranked.map(({ index, unitPrice, dearerBy }, place) => [
              `${place + 1}. ${ready[index].name}`,
              `${Number(((ready[index].product.size * ready[index].product.packs) / units[0].size).toPrecision(6)).toLocaleString(numberLocale())} ${units[0].label}`,
              formatMoney(ready[index].product.price, currency),
              unitMoney(unitPrice),
              dearerBy < 0.005 ? "–" : formatPercent(dearerBy, 1),
            ])}
          />
        )
      }
    />
  );
};

export default UnitPriceCalculator;
