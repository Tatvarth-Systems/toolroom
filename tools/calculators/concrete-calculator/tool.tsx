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
import { formatNumber, readNumber, roundTo } from "@/lib/money";

import { convertLength, readLength, type LengthUnit } from "../_kit/lengths";
import { ROOM_UNITS, type RoomUnit } from "../_kit/room";
import { AddRow, RowCard, useRows } from "../_kit/rows";
import {
  CU_M_PER_CU_FT,
  CU_M_PER_CU_YD,
  KG_PER_TON,
} from "../gravel-and-mulch-calculator/logic";
import {
  BAGS,
  CEMENT_BAGS,
  CONCRETE_DENSITY,
  countBags,
  MIXES,
  mixFor,
  postFits,
  SHAPES,
  volumeOf,
  type BagId,
  type CementBagId,
  type MixId,
  type PartKey,
  type ShapeId,
} from "./logic";

const WAYS = [
  { value: "bags", label: "Bags of dry mix" },
  { value: "truck", label: "Ready-mixed" },
  { value: "own", label: "Mix it yourself" },
] as const;

type Way = (typeof WAYS)[number]["value"];

type Part = Record<PartKey, string> & { shape: ShapeId; count: string };

const BLANK: Part = { shape: "slab", a: "", b: "", c: "", d: "", count: "1" };

/** Returns the fields of a shape. */
const fieldsOf = (shape: ShapeId) =>
  (SHAPES.find(({ value }) => value === shape) ?? SHAPES[0]).fields;

/** Returns the small unit that goes with feet or metres. */
const smallUnit = (unit: RoomUnit): LengthUnit => (unit === "ft" ? "in" : "cm");

/** Reads one part: its sides in metres, how many there are, and the volume once it is complete. */
const readPart = (part: Part, unit: RoomUnit) => {
  const fields = fieldsOf(part.shape).map((field) => ({
    ...field,
    ...(field.kind === "count"
      ? readNumber(part[field.key], { min: 1, max: 100, integer: true })
      : readLength(
          part[field.key],
          field.kind === "long" ? unit : smallUnit(unit),
          1000,
        )),
  }));
  const count = readNumber(part.count, { min: 1, max: 1000, integer: true });
  const sides = Object.fromEntries(
    fields.map(({ key, value }) => [key, value]),
  ) as Partial<Record<PartKey, number>>;
  const { a, b, c, d } = sides;
  const tight =
    part.shape === "post" &&
    a !== undefined &&
    c !== undefined &&
    !postFits(a, c);
  const each =
    a !== undefined &&
    b !== undefined &&
    fields.every(({ value }) => value !== undefined) &&
    !tight
      ? volumeOf(part.shape, { a, b, c, d })
      : undefined;
  return {
    fields: fields.map((field) =>
      tight && field.key === "c"
        ? { ...field, error: "Too wide for the hole" }
        : field,
    ),
    count,
    each,
    wrong: tight || Boolean(count.error) || fields.some(({ error }) => error),
    volume:
      each !== undefined && count.value !== undefined
        ? each * count.value
        : undefined,
  };
};

/** Concrete calculator for slabs, columns, post holes and steps, by the bag, the truck or the mix. */
const ConcreteCalculator = () => {
  const { currency, setCurrency, symbol, exact } = useCurrency();
  const [unit, setUnit] = useState<RoomUnit>("ft");
  const [way, setWay] = useState<Way>("bags");
  const [bag, setBag] = useState<BagId>("lb80");
  const [mix, setMix] = useState<MixId>("1:1.5:3");
  const [cementBag, setCementBag] = useState<CementBagId>("50");
  const parts = useRows<Part>(
    [{ ...BLANK, a: "10", b: "10", c: "4" }],
    BLANK,
    20,
  );
  const { figure, clear } = useFigures(
    // A price belongs to one way of buying in one unit, so it doesn't follow a switch.
    {
      extra: "10",
      "bags-ft": "",
      "bags-m": "",
      "truck-ft": "",
      "truck-m": "",
      "own-ft": "",
      "own-m": "",
    },
    { extra: "10" },
  );
  const extra = figure("extra", { max: 100 });
  const price = figure(`${way}-${unit}`, { max: 1e9 });
  const isFeet = unit === "ft";

  const read = parts.rows.map((part) => readPart(part, unit));
  const volumes = read.flatMap(({ volume }) => volume ?? []);
  const plain =
    volumes.length && !extra.error && !read.some(({ wrong }) => wrong)
      ? volumes.reduce((sum, volume) => sum + volume, 0)
      : undefined;
  const total =
    plain === undefined ? undefined : plain * (1 + (extra.number ?? 0) / 100);

  const volumeName = isFeet ? "cubic yard" : "cubic metre";
  /** Writes a volume in cubic yards or metres. */
  const inVolume = (value: number, decimals = 2): string => {
    const shown = roundTo(value / (isFeet ? CU_M_PER_CU_YD : 1), decimals);
    return `${formatNumber(shown, decimals)} ${volumeName}${shown === 1 ? "" : "s"}`;
  };
  /** Writes a count of bags. */
  const inBags = (count: number): string =>
    `${formatNumber(count)} ${count === 1 ? "bag" : "bags"}`;

  const bags = total === undefined ? 0 : countBags(total, bag);
  const own = total === undefined ? undefined : mixFor(total, mix, cementBag);
  const priced =
    way === "bags"
      ? bags
      : way === "truck"
        ? (total ?? 0) / (isFeet ? CU_M_PER_CU_YD : 1)
        : (own?.bags ?? 0);
  const cost = price.number ? price.number * priced : undefined;
  const { label: bagName, volume: bagVolume } =
    BAGS.find(({ value }) => value === bag) ?? BAGS[0];
  const cementName =
    CEMENT_BAGS.find(({ value }) => value === cementBag)?.label ?? "";

  const headline =
    total === undefined
      ? undefined
      : way === "bags"
        ? inBags(bags)
        : way === "truck"
          ? inVolume(total)
          : `${inBags(own?.bags ?? 0)} of cement`;
  const weight = (total ?? 0) * CONCRETE_DENSITY;
  const rows =
    total !== undefined && own
      ? [
          ...(way === "truck"
            ? []
            : [{ label: "Concrete needed", value: inVolume(total) }]),
          ...(way === "own"
            ? [
                { label: "Sand", value: inVolume(own.sand) },
                { label: "Stone or gravel", value: inVolume(own.stone) },
                {
                  label: "Cement",
                  value: `${formatNumber(own.cement, 0)} kg`,
                },
              ]
            : []),
          isFeet
            ? {
                label: "In cubic feet",
                value: `${formatNumber(roundTo(total / CU_M_PER_CU_FT, 1), 1)} cu ft`,
              }
            : {
                label: "In litres",
                value: `${formatNumber(total * 1000, 0)} litres`,
              },
          {
            label: "Weight once set, about",
            value: isFeet
              ? `${formatNumber(roundTo(weight / KG_PER_TON, 2))} tons`
              : `${formatNumber(roundTo(weight / 1000, 2))} tonnes`,
          },
          ...(cost
            ? [
                {
                  label: way === "own" ? "Cost of the cement" : "Cost",
                  value: exact(cost),
                  strong: true,
                },
              ]
            : []),
        ]
      : [];

  /** Switches between feet and metres, converts the sizes and offers bags that are sold there. */
  const changeUnit = (next: RoomUnit) => {
    if (next === unit) return;
    for (const part of parts.rows)
      parts.change(
        part.id,
        Object.fromEntries(
          fieldsOf(part.shape).flatMap(({ key, kind }) =>
            kind === "count"
              ? []
              : [
                  [
                    key,
                    kind === "long"
                      ? convertLength(part[key], unit, next)
                      : convertLength(
                          part[key],
                          smallUnit(unit),
                          smallUnit(next),
                        ),
                  ],
                ],
          ),
        ),
      );
    setUnit(next);
    setBag(next === "ft" ? "lb80" : "kg20");
  };

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Units"
            options={ROOM_UNITS}
            value={unit}
            onChange={changeUnit}
          />
          <div className="space-y-3">
            <ul className="space-y-3">
              {parts.rows.map((part, index) => (
                <RowCard
                  key={part.id}
                  title={`Part ${index + 1}`}
                  onRemove={
                    parts.rows.length > 1
                      ? () => parts.remove(part.id)
                      : undefined
                  }
                >
                  <div className="grid grid-cols-2 gap-3">
                    <SelectField
                      label="Shape"
                      className="col-span-2"
                      value={part.shape}
                      // The sides mean something else in another shape, so they start blank.
                      onChange={(shape) =>
                        parts.change(part.id, {
                          ...BLANK,
                          shape: shape as ShapeId,
                          count: part.count,
                        })
                      }
                      options={SHAPES}
                    />
                    {read[index].fields.map(({ key, label, kind, error }) => (
                      <NumberField
                        key={key}
                        label={label}
                        suffix={
                          kind === "long"
                            ? unit
                            : kind === "small"
                              ? smallUnit(unit)
                              : undefined
                        }
                        value={part[key]}
                        error={error}
                        onChange={(value) =>
                          parts.change(part.id, { [key]: value })
                        }
                      />
                    ))}
                    <NumberField
                      label="How many"
                      value={part.count}
                      error={read[index].count.error}
                      onChange={(count) => parts.change(part.id, { count })}
                    />
                  </div>
                </RowCard>
              ))}
            </ul>
            <AddRow disabled={parts.full} onClick={() => parts.add()}>
              Add another part
            </AddRow>
          </div>
          <SegmentedControl
            label="How you buy it"
            options={WAYS}
            value={way}
            onChange={setWay}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {way === "bags" && (
              <SelectField
                label="Bag size"
                value={bag}
                onChange={(next) => setBag(next as BagId)}
                options={BAGS}
              />
            )}
            {way === "own" && (
              <>
                <SelectField
                  label="Cement : sand : stone"
                  value={mix}
                  onChange={(next) => setMix(next as MixId)}
                  options={MIXES}
                />
                <SelectField
                  label="Cement bag"
                  value={cementBag}
                  onChange={(next) => setCementBag(next as CementBagId)}
                  options={CEMENT_BAGS}
                />
              </>
            )}
            <NumberField
              label="Extra for waste"
              suffix="%"
              hint="For spills and uneven ground"
              {...extra.props}
            />
            <NumberField
              label={
                way === "truck"
                  ? `Price per ${volumeName}`
                  : way === "bags"
                    ? "Price per bag"
                    : "Price per cement bag"
              }
              prefix={symbol}
              hint="Optional"
              {...price.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              parts.clear();
            }}
          />
        </>
      }
      results={
        total !== undefined && headline ? (
          <>
            <ResultHero
              label={way === "truck" ? "Order" : "Buy"}
              value={headline}
              note={
                way === "bags"
                  ? `${bagName}s of dry concrete mix, with ${extra.number ?? 0}% extra`
                  : way === "own"
                    ? `${cementName}s, with ${extra.number ?? 0}% extra`
                    : `Includes ${extra.number ?? 0}% extra`
              }
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `Buy: ${headline}${way === "bags" ? ` (${bagName})` : ""}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy shopping list"
            />
          </>
        ) : (
          <ResultEmpty>
            Enter the sizes to see how much concrete you need
          </ResultEmpty>
        )
      }
      working={
        total !== undefined &&
        plain !== undefined && (
          <Working
            steps={[
              ...read.flatMap(({ each, volume, count }, index) =>
                each === undefined || volume === undefined
                  ? []
                  : [
                      {
                        label: `Part ${index + 1}`,
                        sum: `${count.value} × ${inVolume(each, 3)}`,
                        result: inVolume(volume, 3),
                      },
                    ],
              ),
              {
                label: "Add the extra",
                sum: `${inVolume(plain, 3)} + ${extra.number ?? 0}%`,
                result: inVolume(total, 3),
              },
              ...(way === "bags"
                ? [
                    {
                      label: "Round up to full bags",
                      sum: isFeet
                        ? `${formatNumber(roundTo(total / CU_M_PER_CU_FT, 1), 1)} cu ft ÷ ${formatNumber(bagVolume / CU_M_PER_CU_FT, 3)} cu ft a bag`
                        : `${formatNumber(total * 1000, 0)} litres ÷ ${formatNumber(bagVolume * 1000, 1)} litres a bag`,
                      result: inBags(bags),
                    },
                  ]
                : []),
              ...(way === "own"
                ? [
                    {
                      label:
                        "Dry materials, before they settle into each other",
                      sum: `${inVolume(total, 3)} × 1.54`,
                      result: inVolume(total * 1.54, 3),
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

export default ConcreteCalculator;
