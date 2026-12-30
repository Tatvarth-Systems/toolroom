"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { fromApi } from "../_kit/volume-correction";
import {
  convertAll,
  PRODUCTS,
  UNITS,
  yearlyTonnes,
  type UnitName,
} from "./logic";

const OWN = [
  { value: "density", label: "Enter a density" },
  { value: "api", label: "Enter an API gravity" },
] as const;

/** Barrels, KL and tonnes for a product, a density or an API gravity. */
const BarrelsToTonnesConverter = () => {
  const [product, setProduct] = useState("crude");
  const [unit, setUnit] = useState<UnitName>("bbl");
  const { figure, clear } = useFigures({
    amount: "1000",
    density: "860",
    api: "33",
  });
  const amount = figure("amount", { max: 1e12 });
  const own = figure("density", { exclusiveMin: true, max: 1200 });
  const api = figure("api", { min: -10, max: 120 });
  const listed = PRODUCTS.find(({ value }) => value === product);
  /** Finds the density in kg/m³ in the chosen way. */
  const findDensity = (): number | undefined => {
    if (listed) return 1000 / listed.kl;
    if (product === "api")
      return api.number === undefined
        ? undefined
        : fromApi(api.number) * 999.016;
    return own.number !== undefined && own.number < 2
      ? own.number * 1000
      : own.number;
  };
  const density = findDensity();
  const isOdd = density !== undefined && density < 400;
  const all =
    amount.number !== undefined && density && !isOdd
      ? convertAll(amount.number, unit, density)
      : undefined;
  const single = density && !isOdd ? convertAll(1, "t", density) : undefined;
  const isMass = "mass" in UNITS.find(({ value }) => value === unit)!;
  /** Writes an amount with fewer decimals as it grows. */
  const plain = (value: number) =>
    formatNumber(value, value >= 1000 ? 1 : value >= 1 ? 3 : 6);
  /** Writes an amount in one of the units. */
  const write = (name: UnitName, short: string) =>
    all ? `${plain(all[name])} ${short}` : "";

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField label="Amount" {...amount.props} />
            <SelectField
              label="Unit"
              value={unit}
              onChange={(value) => setUnit(value as UnitName)}
              options={UNITS}
            />
            <SelectField
              label="Product"
              value={product}
              onChange={setProduct}
              options={[...PRODUCTS, ...OWN]}
              hint={
                listed
                  ? "Average factor of India's PPAC"
                  : "Closer than an average factor"
              }
            />
            {product === "density" && (
              <NumberField
                label="Density at 15°C"
                suffix="kg/m³"
                {...own.props}
                error={
                  own.props.error ?? (isOdd ? "Must be 400 or more" : undefined)
                }
              />
            )}
            {product === "api" && (
              <NumberField
                label="API gravity"
                suffix="°API"
                allowNegative
                {...api.props}
              />
            )}
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        all && single && density ? (
          <>
            <ResultHero
              label={isMass ? "In barrels" : "In tonnes"}
              value={isMass ? write("bbl", "bbl") : write("t", "t")}
              note={`1 tonne = ${formatNumber(single.bbl, 2)} barrels = ${formatNumber(single.kl, 3)} KL`}
            />
            <ResultRows
              rows={[
                { label: "Barrels", value: write("bbl", "bbl") },
                { label: "Kilolitres", value: write("kl", "KL") },
                { label: "Litres", value: write("litre", "L") },
                { label: "US gallons", value: write("gal", "gal") },
                { label: "Tonnes", value: write("t", "t") },
                { label: "Long tons", value: write("lt", "LT") },
                {
                  label: "Density used",
                  value: `${formatNumber(density, 1)} kg/m³`,
                },
                {
                  label: "If this is the amount for a day, in a year",
                  value: `${formatNumber(yearlyTonnes(all.bbl, density), 4)} million t`,
                },
              ]}
            />
          </>
        ) : (
          <ResultEmpty>Enter an amount and a product</ResultEmpty>
        )
      }
    />
  );
};

export default BarrelsToTonnesConverter;
