"use client";

import { useState } from "react";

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
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, numberLocale } from "@/lib/money";

import { TEMPERATURE, useDensity } from "../_kit/use-density";
import { AIR, betweenLines, stockOf } from "./logic";

const MODES = [
  { value: "one", label: "One dip" },
  { value: "two", label: "Before and after" },
] as const;

const SOURCES = [
  { value: "volume", label: "Volume read from the chart" },
  { value: "lines", label: "Two chart lines around the dip" },
] as const;

const EXAMPLES = {
  first: {
    total: "1254.36",
    water: "2.15",
    celsius: "31.5",
    roof: "0",
    dip: "645.4",
    lowDip: "645",
    lowVolume: "1253.58",
    highDip: "646",
    highVolume: "1255.53",
  },
  second: {
    total: "3420.8",
    water: "2.15",
    celsius: "33",
    roof: "0",
    dip: "1760.4",
    lowDip: "1760",
    lowVolume: "3420.02",
    highDip: "1761",
    highVolume: "3421.97",
  },
};

/** Writes a figure with all its decimals, as on a gauge ticket. */
const exact = (value: number, decimals = 3): string =>
  value.toLocaleString(numberLocale(), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

/** Keeps the figures of one dip and draws their fields. */
const useDip = (example: (typeof EXAMPLES)["first"]) => {
  const [source, setSource] = useState<"volume" | "lines">("volume");
  const { figure, clear } = useFigures(example);
  const size = { max: 1e6 };
  const total = figure("total", size);
  const water = figure("water", size);
  const celsius = figure("celsius", TEMPERATURE);
  const roof = figure("roof", { max: 5000 });
  const dip = figure("dip", { max: 1e5 });
  const lowDip = figure("lowDip", { max: 1e5 });
  const lowVolume = figure("lowVolume", size);
  const highDip = figure("highDip", { max: 1e5 });
  const highVolume = figure("highVolume", size);
  const lines = [dip, lowDip, lowVolume, highDip, highVolume].map(
    ({ number }) => number,
  );
  const isFull = lines.every((number) => number !== undefined);
  const between = isFull
    ? betweenLines(
        dip.number!,
        { dip: lowDip.number!, volume: lowVolume.number! },
        { dip: highDip.number!, volume: highVolume.number! },
      )
    : undefined;
  const volume = source === "volume" ? total.number : between;
  const reading =
    volume !== undefined &&
    celsius.number !== undefined &&
    !water.error &&
    !roof.error
      ? {
          total: volume,
          water: water.number ?? 0,
          celsius: celsius.number,
          roof: roof.number ?? 0,
        }
      : undefined;

  return {
    reading,
    clear,
    fields: (
      <div className="grid items-start gap-3 sm:grid-cols-2">
        <SelectField
          label="Total volume"
          value={source}
          onChange={(value) => setSource(value as typeof source)}
          options={SOURCES}
          className="sm:col-span-2"
        />
        {source === "volume" ? (
          <NumberField
            label="Volume for the dip, with water"
            suffix="KL"
            {...total.props}
          />
        ) : (
          <>
            <NumberField
              label="Dip"
              suffix="cm"
              {...dip.props}
              error={
                dip.props.error ??
                (isFull && between === undefined
                  ? "Must lie between the two chart lines"
                  : undefined)
              }
              hint={between === undefined ? undefined : `${exact(between)} KL`}
              className="sm:col-span-2"
            />
            <NumberField
              label="Chart line below: dip"
              suffix="cm"
              {...lowDip.props}
            />
            <NumberField
              label="Chart line below: volume"
              suffix="KL"
              {...lowVolume.props}
            />
            <NumberField
              label="Chart line above: dip"
              suffix="cm"
              {...highDip.props}
            />
            <NumberField
              label="Chart line above: volume"
              suffix="KL"
              {...highVolume.props}
            />
          </>
        )}
        <NumberField label="Water by the chart" suffix="KL" {...water.props} />
        <NumberField
          label="Temperature in the tank"
          suffix="°C"
          allowNegative
          hint="Average of top, middle and bottom"
          {...celsius.props}
        />
        <NumberField
          label="Weight of a floating roof"
          suffix="t"
          hint="0 for a fixed roof, or if the chart allows for it"
          {...roof.props}
        />
      </div>
    ),
  };
};

/** Tank stock: from dip, water, temperature and density to KL at 15°C and tonnes. */
const TankStockCalculator = () => {
  const [mode, setMode] = useState<"one" | "two">("one");
  const density = useDensity("832.4");
  const first = useDip(EXAMPLES.first);
  const second = useDip(EXAMPLES.second);
  const { at15, table } = density;
  /** Works out the stock of a dip when everything is there. */
  const work = (reading: typeof first.reading) => {
    const stock = at15 && reading ? stockOf(reading, at15, table) : undefined;
    return stock && stock.observed >= 0 ? stock : undefined;
  };
  const [one, two] = [work(first.reading), work(second.reading)];
  const isTwo = mode === "two";
  const ready = isTwo ? one && two : one;
  const moved = one && two && isTwo ? two.standard - one.standard : undefined;
  const shown = [one, ...(isTwo ? [two] : [])].filter(
    (stock) => stock !== undefined,
  );
  const isNegative = Boolean(
    at15 && first.reading && !one && (!isTwo || second.reading),
  );
  /** Writes one kind of figure for each dip and, with two, the difference. */
  const rowOf = (
    label: string,
    pick: (stock: NonNullable<typeof one>) => number,
    decimals = 3,
    hasDifference = true,
  ) => [
    label,
    ...shown.map((stock) => exact(pick(stock), decimals)),
    ...(isTwo
      ? [
          hasDifference && one && two
            ? exact(pick(two) - pick(one), decimals)
            : "–",
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <SegmentedControl
              label="Number of dips"
              options={MODES}
              value={mode}
              onChange={setMode}
            />
            {density.fields}
            <section aria-label="First dip" className="space-y-3">
              <h2 className="font-sans text-sm font-semibold tracking-normal">
                {isTwo ? "Before" : "The dip"}
              </h2>
              {first.fields}
            </section>
            {isTwo && (
              <section aria-label="Second dip" className="space-y-3">
                <h2 className="font-sans text-sm font-semibold tracking-normal">
                  After
                </h2>
                {second.fields}
              </section>
            )}
            <FigureActions
              onClear={() => {
                density.clear();
                first.clear();
                second.clear();
              }}
            />
          </>
        }
        results={
          ready && one ? (
            <>
              <ResultHero
                label={
                  moved === undefined
                    ? "Stock at 15°C"
                    : moved < 0
                      ? "Taken out, at 15°C"
                      : "Received, at 15°C"
                }
                value={`${exact(Math.abs(moved ?? one.standard))} KL`}
                note={`${exact(Math.abs(moved === undefined ? one.weight : two!.weight - one.weight))} tonnes in air`}
              />
              {!isTwo && (
                <ResultRows
                  rows={[
                    {
                      label: "Product at tank temperature",
                      value: `${exact(one.observed)} KL`,
                    },
                    ...(one.displaced
                      ? [
                          {
                            label: "Pushed aside by the roof",
                            value: `${exact(one.displaced)} KL`,
                          },
                        ]
                      : []),
                    {
                      label: "Factor to 15°C (table 54)",
                      value: one.factor.toFixed(5),
                    },
                    {
                      label: "Tonnes in vacuum",
                      value: `${exact(one.mass)} t`,
                    },
                    {
                      label: "Tonnes in air",
                      value: `${exact(one.weight)} t`,
                    },
                  ]}
                />
              )}
              <p className="text-xs leading-relaxed text-muted">
                For checking by hand. Custody transfer follows the certified
                chart and the tables named in your contract.
              </p>
            </>
          ) : (
            <ResultEmpty>
              {isNegative
                ? "Water and roof are more than the total"
                : "Enter the density and the dip"}
            </ResultEmpty>
          )
        }
        working={
          !isTwo &&
          one &&
          at15 && (
            <Working
              steps={[
                {
                  label: "Product = total − water − roof",
                  sum: `${exact(first.reading!.total)} − ${exact(first.reading!.water)} − ${exact(one.displaced)}`,
                  result: `${exact(one.observed)} KL`,
                },
                {
                  label: "KL at 15°C = product × factor",
                  sum: `${exact(one.observed)} × ${one.factor.toFixed(5)}`,
                  result: `${exact(one.standard)} KL`,
                },
                {
                  label: "Tonnes in air = KL at 15°C × (density − 1.1) ÷ 1000",
                  sum: `${exact(one.standard)} × ${formatNumber(at15 - AIR, 1)} ÷ 1,000`,
                  result: `${exact(one.weight)} t`,
                },
              ]}
            />
          )
        }
      />
      {isTwo && ready && (
        <FigureTable
          caption="Both dips"
          head={["", "Before", "After", "Difference"]}
          rows={[
            rowOf("Product at tank temperature, KL", (one) => one.observed),
            rowOf("Factor to 15°C", (one) => one.factor, 5, false),
            rowOf("KL at 15°C", (one) => one.standard),
            rowOf("Tonnes in vacuum", (one) => one.mass),
            rowOf("Tonnes in air", (one) => one.weight),
          ]}
          note="Both dips use the same density. If the new product differs, work them out one at a time."
        />
      )}
    </div>
  );
};

export default TankStockCalculator;
