"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { useCurrency } from "@/components/tool/currency-select";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { KG_PER_LB } from "../_shipping/units";
import { billParcel, freeVolume, RULES, type Rule, type System } from "./logic";

const SYSTEMS = [
  { value: "us", label: "Inches, pounds" },
  { value: "metric", label: "cm, kg" },
] as const;

const CARRIER_OPTIONS = [
  ...RULES.map(({ value, label }) => ({ value, label })),
  { value: "own", label: "My own divisor" },
];

/** Writes a number with western digit grouping. */
const plain = (value: number, decimals = 2): string =>
  formatNumber(value, decimals, "en-US");

/** Finds the weight a carrier charges for from a parcel's size and weight. */
const DimensionalWeightCalculator = () => {
  const { home } = useCurrency();
  const [picked, setSystem] = useState<System>();
  const system = picked ?? (home === "USD" ? "us" : "metric");
  const [carrier, setCarrier] = useState("ups");
  const metric = system === "metric";
  const { figure, clear } = useFigures(
    {
      length: metric ? "45" : "18",
      width: metric ? "35" : "14",
      height: metric ? "30" : "12",
      weight: metric ? "4" : "9",
      count: "1",
      divisor: metric ? "4000" : "150",
    },
    { count: "1", divisor: metric ? "4000" : "150" },
  );
  const rules = { exclusiveMin: true, max: 10_000 } as const;
  const length = figure("length", rules);
  const width = figure("width", rules);
  const height = figure("height", rules);
  const weight = figure("weight", { exclusiveMin: true, max: 100_000 });
  const count = figure("count", { min: 1, max: 10_000, integer: true });
  const divisor = figure("divisor", { exclusiveMin: true, max: 100_000 });

  const [long, wide, short] = metric ? ["cm", "cm", "kg"] : ["in", "in", "lb"];
  const own: Rule | undefined =
    divisor.number === undefined
      ? undefined
      : {
          value: "own",
          label: "Your divisor",
          inches: divisor.number,
          cm: divisor.number,
        };
  const rule =
    carrier === "own" ? own : RULES.find(({ value }) => value === carrier);
  const parcel =
    length.number !== undefined &&
    width.number !== undefined &&
    height.number !== undefined &&
    weight.number !== undefined &&
    count.number !== undefined
      ? {
          length: length.number,
          width: width.number,
          height: height.number,
          weight: weight.number,
          count: count.number,
          system,
        }
      : undefined;
  const billed = rule && parcel && billParcel(rule, parcel);
  const many = (parcel?.count ?? 1) > 1;
  const side = billed?.unit === "lb" ? "in" : "cm";
  /** Writes a weight in the unit the carrier charges in. */
  const weigh = (value: number): string =>
    `${plain(value)} ${billed?.unit ?? short}`;

  const results =
    billed && rule && parcel
      ? [
          {
            label: "Weight from its size",
            value:
              billed.sizeExact === 0 ? "Doesn’t count" : weigh(billed.size),
          },
          { label: "Weight on the scale", value: weigh(billed.actual) },
          ...(many && !rule.together
            ? [{ label: "Charged for each parcel", value: weigh(billed.each) }]
            : []),
          {
            label: "Volume of one parcel",
            value: `${plain(billed.volume, 0)} ${side}³`,
          },
        ]
      : [];
  const checks: Check[] =
    billed && rule
      ? [
          billed.bySize
            ? {
                level: "advice",
                text: `You pay for ${weigh(billed.size - billed.actual)} of air${rule.together ? "" : " in each parcel"}. A box of ${plain(freeVolume(rule, billed) / (rule.together ? (parcel?.count ?? 1) : 1), 0)} ${side}³ or less would be charged by weight alone.`,
              }
            : {
                level: "good",
                text: "The weight decides here. A smaller box wouldn’t lower the charge.",
              },
          ...(rule.most !== undefined && billed.size === rule.most
            ? [
                {
                  level: "advice",
                  text: `USPS charges at most ${rule.most} lb for size.`,
                } as const,
              ]
            : []),
        ]
      : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Units"
            options={SYSTEMS}
            value={system}
            onChange={setSystem}
          />
          <SelectField
            label="Carrier"
            value={carrier}
            onChange={setCarrier}
            options={CARRIER_OPTIONS}
          />
          <div className="grid grid-cols-3 gap-4">
            <NumberField label="Length" suffix={long} {...length.props} />
            <NumberField label="Width" suffix={wide} {...width.props} />
            <NumberField label="Height" suffix={wide} {...height.props} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <NumberField
              label="Weight of one parcel"
              suffix={short}
              {...weight.props}
            />
            <NumberField label="Number of parcels" {...count.props} />
            {carrier === "own" && (
              <NumberField
                label="Divisor"
                hint="From your contract with the carrier"
                {...divisor.props}
              />
            )}
          </div>
          <FigureActions onClear={clear}>
            <p className="text-sm text-muted">
              Measure the outside of the packed box at its widest points.
            </p>
          </FigureActions>
        </>
      }
      results={
        billed && rule && parcel ? (
          <>
            <ResultHero
              label={many ? "Charged weight for all" : "Charged weight"}
              value={weigh(billed.total)}
              note={
                billed.unit === "lb"
                  ? `About ${plain(billed.total * KG_PER_LB, 1)} kg`
                  : `About ${plain(billed.total / KG_PER_LB, 1)} lb`
              }
            />
            <ResultRows rows={results} />
            <CheckList title="Size or weight?" checks={checks} />
            <CopyButton
              value={[
                `${rule.label}: ${weigh(billed.total)} charged`,
                ...results.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter the size and weight of the parcel</ResultEmpty>
        )
      }
      working={
        billed &&
        rule &&
        parcel && (
          <div className="space-y-5">
            <Working
              steps={[
                {
                  label: rule.together
                    ? "Volume of one parcel"
                    : `Volume, with each side rounded up to a whole ${side === "in" ? "inch" : "centimeter"}`,
                  sum: billed.sides.map((value) => plain(value)).join(" × "),
                  result: `${plain(billed.volume)} ${side}³`,
                },
                ...(billed.sizeExact > 0
                  ? [
                      {
                        label: `Volume ÷ ${plain(billed.divisor)}, rounded up to ${billed.unit === "lb" ? "a whole pound" : "half a kilogram"}`,
                        sum: `${plain(billed.volume)}${rule.together && many ? ` × ${parcel.count}` : ""} ÷ ${plain(billed.divisor)} = ${plain(billed.sizeExact)}`,
                        result: weigh(billed.size),
                      },
                    ]
                  : []),
                {
                  label: "The higher of size and scale",
                  sum: `${weigh(billed.size)} or ${weigh(billed.actual)}`,
                  result: weigh(billed.each),
                },
              ]}
            />
            <FigureTable
              caption="The same shipment with each carrier"
              head={["Carrier", "Divisor", "By size", "Charged"]}
              rows={RULES.map((other) => {
                const result = billParcel(other, parcel);
                return [
                  other.label,
                  plain(result.divisor),
                  result.sizeExact === 0
                    ? "–"
                    : `${plain(result.size)} ${result.unit}`,
                  `${plain(result.total)} ${result.unit}`,
                ];
              })}
              note="A higher weight doesn’t always mean a higher price, because each carrier has its own rates."
            />
          </div>
        )
      }
    />
  );
};

export default DimensionalWeightCalculator;
