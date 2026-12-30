"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, roundTo } from "@/lib/money";

import { AreaRows, useSurfaces } from "../_kit/area-rows";
import { inSquare } from "../_kit/areas";
import { LENGTH_UNITS, type LengthUnit } from "../_kit/lengths";
import { areaRows, withExtra } from "./logic";

const PRICE_UNITS = [
  { value: "ft", label: "sq ft" },
  { value: "yd", label: "sq yd" },
  { value: "m", label: "sq m" },
] as const;

type PriceUnit = (typeof PRICE_UNITS)[number]["value"];

/** Square footage calculator for rooms and plots made of several shapes, with waste and cost. */
const SquareFootageCalculator = () => {
  const { currency, setCurrency, symbol, exact } = useCurrency();
  const [unit, setUnit] = useState<LengthUnit>("ft");
  const [priceUnit, setPriceUnit] = useState<PriceUnit>("ft");
  const surfaces = useSurfaces(
    [
      { a: "14' 6\"", b: "12" },
      { a: "8", b: "5" },
    ],
    unit,
  );
  const { figure, clear } = useFigures(
    { extra: "0", ft: "", yd: "", m: "" },
    { extra: "0" },
  );
  const extra = figure("extra", { max: 100 });
  const price = figure(priceUnit, { max: 1e9 });

  const area =
    surfaces.area !== undefined && surfaces.area > 0
      ? surfaces.area
      : undefined;
  const toBuy =
    area !== undefined && !extra.error
      ? withExtra(area, extra.number ?? 0)
      : undefined;
  const cost =
    toBuy !== undefined && price.number
      ? inSquare(toBuy, priceUnit) * price.number
      : undefined;
  const priceName =
    PRICE_UNITS.find(({ value }) => value === priceUnit)?.label ?? "";
  /** Writes an area in square feet. */
  const feet = (value: number): string =>
    `${formatNumber(roundTo(inSquare(value, "ft")))} sq ft`;

  const rows =
    area !== undefined && toBuy !== undefined
      ? [
          ...areaRows(area).slice(1),
          ...(extra.number
            ? [{ label: `With ${extra.number}% extra`, value: feet(toBuy) }]
            : []),
          ...(cost
            ? [{ label: "Cost", value: exact(cost), strong: true }]
            : []),
        ]
      : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SelectField
            label="Measured in"
            value={unit}
            onChange={(next) => {
              surfaces.convert(next as LengthUnit);
              setUnit(next as LengthUnit);
            }}
            options={LENGTH_UNITS}
            hint={
              unit === "ft"
                ? "Feet with inches work too: 12' 6\" or 12 ft 6 in"
                : undefined
            }
          />
          <AreaRows surfaces={surfaces} unit={unit} />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Extra for waste"
              suffix="%"
              hint="About 10 for flooring, 0 for the plain area"
              {...extra.props}
            />
            <NumberField
              label={`Price per ${priceName}`}
              prefix={symbol}
              hint="Optional"
              {...price.props}
            />
            <SegmentedControl
              label="Price is per"
              options={PRICE_UNITS}
              value={priceUnit}
              onChange={setPriceUnit}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              surfaces.list.clear();
            }}
          />
        </>
      }
      results={
        area !== undefined ? (
          <>
            <ResultHero
              label="Total area"
              value={feet(area)}
              note={
                surfaces.list.rows.length > 1
                  ? `${surfaces.list.rows.length} areas together`
                  : undefined
              }
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `Total area: ${feet(area)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {surfaces.area === undefined
              ? "Enter the sizes to see the area"
              : "You take away more than there is"}
          </ResultEmpty>
        )
      }
      working={
        area !== undefined && (
          <Working
            steps={[
              ...surfaces.read.flatMap(({ area: each }, index) =>
                each === undefined
                  ? []
                  : [
                      {
                        label: `Area ${index + 1}${each < 0 ? ", taken away" : ""}`,
                        sum: `${surfaces.list.rows[index].count} × ${feet(
                          Math.abs(each) /
                            (surfaces.read[index].count.value ?? 1),
                        )}`,
                        result: feet(each),
                      },
                    ],
              ),
              {
                label: "All areas together",
                sum: surfaces.read
                  .flatMap(({ area: each }) =>
                    each === undefined
                      ? []
                      : formatNumber(roundTo(inSquare(each, "ft"))),
                  )
                  .join(" + "),
                result: feet(area),
              },
              ...(cost
                ? [
                    {
                      label: "Cost",
                      sum: `${formatNumber(roundTo(inSquare(toBuy ?? 0, priceUnit)))} ${priceName} × ${exact(price.number ?? 0)}`,
                      result: exact(cost),
                    },
                  ]
                : []),
            ]}
          />
        )
      }
    />
  );
};

export default SquareFootageCalculator;
