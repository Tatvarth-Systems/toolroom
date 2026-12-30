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
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, readNumber } from "@/lib/money";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";

import {
  KG_PER_LB,
  LENGTH_UNITS,
  toCm,
  toKg,
  type LengthUnit,
  type WeightUnit,
} from "../_shipping/units";
import {
  CONTAINERS,
  containersFor,
  fitInSpace,
  PALLETS,
  totalShipment,
  USABLE,
  type Carton,
} from "./logic";

/** Kinds of carton at once; more belongs in a spreadsheet. */
const MAX_ROWS = 30;

const WEIGHT_UNITS = [
  { value: "kg", label: "Kilograms" },
  { value: "lb", label: "Pounds" },
] as const;

const BLANK = { length: "", width: "", height: "", weight: "", count: "" };

/** Usual height of goods on a pallet, about 150 cm, in each unit. */
const STACK: Readonly<Record<LengthUnit, string>> = {
  cm: "150",
  mm: "1500",
  m: "1.5",
  in: "60",
  ft: "5",
};

/** Writes a number with western digit grouping. */
const plain = (value: number, decimals = 2): string =>
  formatNumber(value, decimals, "en-US");

const SIZE = { exclusiveMin: true, max: 100_000 } as const;

/** Reads the fields of one carton, with a message for each one that can't be used. */
const readRow = (row: typeof BLANK) => ({
  length: readNumber(row.length, SIZE),
  width: readNumber(row.width, SIZE),
  height: readNumber(row.height, SIZE),
  weight: readNumber(row.weight, { max: 1_000_000 }),
  count: readNumber(row.count, { min: 1, max: 1_000_000, integer: true }),
});

/** Adds up cubic meters of cartons and shows how they fit in containers and on pallets. */
const CbmCalculator = () => {
  const { home } = useCurrency();
  const [pickedUnit, setUnit] = useState<LengthUnit>();
  const [pickedWeight, setWeightUnit] = useState<WeightUnit>();
  const [tip, setTip] = useState(false);
  const american = home === "USD";
  const unit = pickedUnit ?? (american ? "in" : "cm");
  const weightUnit = pickedWeight ?? (american ? "lb" : "kg");
  const { rows, full, change, add, remove, clear } = useRows(
    [
      american
        ? {
            length: "24",
            width: "16",
            height: "14",
            weight: "33",
            count: "240",
          }
        : {
            length: "60",
            width: "40",
            height: "35",
            weight: "15",
            count: "240",
          },
    ],
    BLANK,
    MAX_ROWS,
  );
  const stacking = useFigures({ height: STACK[unit] });
  const stack = stacking.figure("height", SIZE);

  const read = rows.map(readRow);
  const cartons = read.flatMap((row): Carton[] =>
    row.length.value === undefined ||
    row.width.value === undefined ||
    row.height.value === undefined ||
    row.weight.error ||
    row.count.error
      ? []
      : [
          {
            length: toCm(row.length.value, unit),
            width: toCm(row.width.value, unit),
            height: toCm(row.height.value, unit),
            weight: toKg(row.weight.value ?? 0, weightUnit),
            count: row.count.value ?? 1,
          },
        ],
  );
  const ready = cartons.length > 0 && cartons.length === rows.length;
  const totals = totalShipment(cartons);
  const single = cartons.length === 1 ? cartons[0] : undefined;
  /** Writes a weight in the visitor's unit. */
  const weigh = (kg: number): string =>
    `${plain(weightUnit === "lb" ? kg / KG_PER_LB : kg, 1)} ${weightUnit}`;

  const results = [
    { label: "In cubic feet", value: `${plain(totals.cubicFeet, 1)} ft³` },
    { label: "Cartons", value: plain(totals.count) },
    { label: "Gross weight", value: weigh(totals.weight) },
    {
      label: "Sea freight, shared container",
      value: `${plain(totals.seaTons)} freight tons`,
    },
    { label: "Air freight, charged as", value: weigh(totals.airWeight) },
  ];
  const oversize = cartons.some(
    (carton) =>
      fitInSpace(CONTAINERS[2], { ...carton, weight: 0 }, true).count === 0,
  );
  const checks: Check[] = [
    ...(totals.weight === 0
      ? [
          {
            level: "advice",
            text: "Add the weights. Heavy goods can fill a container’s weight limit long before its space.",
          } as const,
        ]
      : []),
    ...(oversize
      ? [
          {
            level: "missing",
            text: "One of the cartons is too big for a standard container.",
          } as const,
        ]
      : []),
    ...(totals.cbm > 0 && totals.cbm < 1 && totals.weight < 1000
      ? [
          {
            level: "advice",
            text: "Forwarders often have a minimum charge of one freight ton, so a small shipment may be cheaper by courier or air.",
          } as const,
        ]
      : []),
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid grid-cols-2 gap-4">
            <SelectField
              label="Sizes in"
              value={unit}
              onChange={(value) => setUnit(value as LengthUnit)}
              options={LENGTH_UNITS}
            />
            <SelectField
              label="Weights in"
              value={weightUnit}
              onChange={(value) => setWeightUnit(value as WeightUnit)}
              options={WEIGHT_UNITS}
            />
          </div>
          <ul className="space-y-3">
            {rows.map((row, index) => (
              <RowCard
                key={row.id}
                title={`Carton ${index + 1}`}
                onRemove={rows.length > 1 ? () => remove(row.id) : undefined}
              >
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      ["length", "Length"],
                      ["width", "Width"],
                      ["height", "Height"],
                    ] as const
                  ).map(([key, label]) => (
                    <NumberField
                      key={key}
                      label={label}
                      suffix={unit}
                      value={row[key]}
                      onChange={(value) => change(row.id, { [key]: value })}
                      error={read[index][key].error}
                    />
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <NumberField
                    label="Weight of one"
                    suffix={weightUnit}
                    value={row.weight}
                    onChange={(weight) => change(row.id, { weight })}
                    error={read[index].weight.error}
                  />
                  <NumberField
                    label="How many"
                    value={row.count}
                    onChange={(count) => change(row.id, { count })}
                    error={read[index].count.error}
                  />
                </div>
              </RowCard>
            ))}
          </ul>
          <AddRow disabled={full} onClick={() => add()}>
            Add another size
          </AddRow>
          {single && (
            <div className="space-y-4">
              <Checkbox
                label="Cartons may lie on their side"
                checked={tip}
                onChange={(event) => setTip(event.target.checked)}
              />
              <NumberField
                label="Height of the goods on a pallet, at most"
                suffix={unit}
                {...stack.props}
              />
            </div>
          )}
          <FigureActions onClear={() => clear()} />
        </>
      }
      results={
        ready ? (
          <>
            <ResultHero
              label="Total volume"
              value={`${plain(totals.cbm, 3)} m³`}
              note="Cubic meters, or CBM"
            />
            <ResultRows rows={results} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                `Volume: ${plain(totals.cbm, 3)} m³`,
                ...results.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter the size and number of your cartons</ResultEmpty>
        )
      }
      working={
        ready && (
          <div className="space-y-5">
            <Working
              steps={[
                ...cartons.slice(0, 5).map((carton, index) => ({
                  label:
                    cartons.length > 1
                      ? `Carton ${index + 1}, sides in meters`
                      : "Sides in meters × number of cartons",
                  sum: `${[carton.length, carton.width, carton.height].map((value) => plain(value / 100, 4)).join(" × ")} × ${plain(carton.count)}`,
                  result: `${plain(totalShipment([carton]).cbm, 3)} m³`,
                })),
                {
                  label: "Air freight weight of the volume",
                  sum: `${plain(totals.cbm, 3)} m³ × 1,000,000 ÷ 6,000`,
                  result: `${plain((totals.cbm * 1_000_000) / 6000, 1)} kg`,
                },
              ]}
            />
            <FigureTable
              caption="In a container"
              head={
                single
                  ? ["Container", "Fits", "Space used", "Weight used", "Needed"]
                  : ["Container", "Space used", "Weight used", "Needed"]
              }
              rows={CONTAINERS.map((container) => {
                const fit = single && fitInSpace(container, single, tip);
                const needed =
                  fit === undefined
                    ? plain(containersFor(container, totals))
                    : fit.count > 0
                      ? plain(Math.ceil(totals.count / fit.count))
                      : "–";
                return [
                  container.name,
                  ...(fit
                    ? [`${plain(fit.count)}${fit.byWeight ? " (weight)" : ""}`]
                    : []),
                  `${plain((totals.cbm / container.cbm) * 100, 0)}%`,
                  `${plain((totals.weight / container.payload) * 100, 0)}%`,
                  needed,
                ];
              })}
              note={
                single
                  ? "“Fits” counts whole cartons in straight layers, without pallets. “(weight)” means that the weight limit comes first. Road limits can be lower."
                  : `“Needed” assumes that mixed cartons fill ${USABLE * 100}% of the space. Road weight limits can be lower.`
              }
            />
            {single && stack.number !== undefined && (
              <FigureTable
                caption="On pallets"
                head={["Pallet", "Layers", "Cartons", "Pallets"]}
                rows={PALLETS.map((pallet) => {
                  const fit = fitInSpace(
                    { ...pallet, height: toCm(stack.number ?? 0, unit) },
                    single,
                    tip,
                  );
                  return [
                    pallet.name,
                    plain(fit.layers),
                    plain(fit.count),
                    fit.count > 0
                      ? plain(Math.ceil(totals.count / fit.count))
                      : "–",
                  ];
                })}
                note={`Nothing hangs over the edge. One pallet of the most cartons above weighs up to ${weigh(
                  Math.max(
                    ...PALLETS.map(
                      (pallet) =>
                        fitInSpace(
                          { ...pallet, height: toCm(stack.number ?? 0, unit) },
                          single,
                          tip,
                        ).count,
                    ),
                  ) * single.weight,
                )} without the pallet itself.`}
              />
            )}
          </div>
        )
      }
    />
  );
};

export default CbmCalculator;
