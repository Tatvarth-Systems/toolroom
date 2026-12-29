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

import { AreaRows, useSurfaces } from "../_kit/area-rows";
import { formatArea, ROOM_UNITS, type RoomUnit } from "../_kit/room";
import {
  BAGS,
  CU_M_PER_CU_FT,
  CU_M_PER_CU_YD,
  fromPoundsPerYard,
  KG_PER_TON,
  MATERIALS,
  planLayer,
  type BagId,
  type MaterialId,
} from "./logic";

const PRICES = [
  { value: "volume", label: "Volume" },
  { value: "weight", label: "Weight" },
  { value: "bag", label: "Bag" },
] as const;

type PriceBy = (typeof PRICES)[number]["value"];

/** Reads a depth or weight, which must be more than 0. */
const readTyped = (text: string, max: number) =>
  readNumber(text, { exclusiveMin: true, max });

/** Works out how much gravel, mulch, soil or sand covers an area to a depth, by volume, weight and bags. */
const GravelAndMulchCalculator = () => {
  const { currency, setCurrency, symbol, exact } = useCurrency();
  const [unit, setUnit] = useState<RoomUnit>("ft");
  const [materialId, setMaterialId] = useState<MaterialId>("gravel");
  const [bag, setBag] = useState<BagId>("none");
  const [priceBy, setPriceBy] = useState<PriceBy>("volume");
  // Depth and weight follow the material until the visitor types their own.
  const [depthText, setDepthText] = useState<string>();
  const [weightText, setWeightText] = useState<string>();
  const surfaces = useSurfaces([{ a: "20", b: "10" }], unit);
  const { figure, clear } = useFigures(
    // A price belongs to one measure in one unit, so it doesn't follow a switch.
    {
      extra: "10",
      "volume-ft": "",
      "volume-m": "",
      "weight-ft": "",
      "weight-m": "",
      "bag-ft": "",
      "bag-m": "",
    },
    { extra: "10" },
  );

  const isFeet = unit === "ft";
  const material =
    MATERIALS.find(({ value }) => value === materialId) ?? MATERIALS[0];
  const usualDepth = String(
    isFeet ? material.inches : roundTo(material.inches * 2.5, 1),
  );
  const usualWeight = String(
    isFeet
      ? material.pounds
      : roundTo(fromPoundsPerYard(material.pounds) / 10, 0) * 10,
  );
  const depth = readTyped(depthText ?? usualDepth, isFeet ? 120 : 300);
  const weight = readTyped(weightText ?? usualWeight, 20_000);
  const extra = figure("extra", { max: 100 });

  const area =
    surfaces.area !== undefined && surfaces.area > 0
      ? surfaces.area
      : undefined;
  const answer =
    area !== undefined && depth.value && weight.value && !extra.error
      ? planLayer({
          area,
          depth: depth.value * (isFeet ? 0.0254 : 0.01),
          extraPercent: extra.number ?? 0,
          density: isFeet ? fromPoundsPerYard(weight.value) : weight.value,
          bag,
        })
      : undefined;

  const volumeName = isFeet ? "cubic yard" : "cubic metre";
  const weightName = isFeet ? "ton" : "tonne";
  const volume = answer && answer.volume / (isFeet ? CU_M_PER_CU_YD : 1);
  const tons = answer && answer.weight / (isFeet ? KG_PER_TON : 1000);
  const by = priceBy === "bag" && bag === "none" ? "volume" : priceBy;
  const price = figure(`${by}-${unit}`, { max: 1e9 });
  const amount =
    by === "volume" ? volume : by === "weight" ? tons : answer?.bags;
  const cost = amount && price.number ? amount * price.number : undefined;
  /** Writes an amount with its unit. */
  const many = (value: number, name: string, decimals = 2): string => {
    const shown = roundTo(value, decimals);
    return `${formatNumber(shown, decimals)} ${name}${shown === 1 ? "" : "s"}`;
  };

  const headline = volume !== undefined && many(volume, volumeName);
  const rows =
    answer && volume !== undefined && tons !== undefined
      ? [
          { label: "Weight, about", value: many(tons, weightName) },
          ...(answer.bags
            ? [
                {
                  label: BAGS.find(({ value }) => value === bag)?.label ?? "",
                  value: many(answer.bags, "bag", 0),
                  strong: true,
                },
              ]
            : []),
          { label: "Area to cover", value: formatArea(area ?? 0, unit) },
          isFeet
            ? {
                label: "In cubic feet",
                value: `${formatNumber(roundTo(answer.volume / CU_M_PER_CU_FT, 1), 1)} cu ft`,
              }
            : {
                label: "In litres",
                value: `${formatNumber(answer.volume * 1000, 0)} litres`,
              },
          ...(cost
            ? [{ label: "Cost", value: exact(cost), strong: true }]
            : []),
        ]
      : [];

  /** Switches between feet and metres and converts what was typed. */
  const changeUnit = (next: RoomUnit) => {
    if (next === unit) return;
    surfaces.convert(next);
    if (depth.value && depthText !== undefined)
      setDepthText(
        String(
          roundTo(next === "m" ? depth.value * 2.54 : depth.value / 2.54, 1),
        ),
      );
    setWeightText(undefined);
    setBag("none");
    setUnit(next);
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
          <SelectField
            label="Material"
            value={materialId}
            onChange={(next) => {
              setMaterialId(next as MaterialId);
              setDepthText(undefined);
              setWeightText(undefined);
            }}
            options={MATERIALS}
          />
          <AreaRows surfaces={surfaces} unit={unit} />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Depth"
              suffix={isFeet ? "in" : "cm"}
              value={depthText ?? usualDepth}
              error={depth.error}
              onChange={setDepthText}
            />
            <NumberField
              label="Extra"
              suffix="%"
              hint="For settling and spills"
              {...extra.props}
            />
            <NumberField
              label={`Weight of a ${volumeName}`}
              suffix={isFeet ? "lb" : "kg"}
              hint="Ask your supplier for theirs"
              value={weightText ?? usualWeight}
              error={weight.error}
              onChange={setWeightText}
            />
            <SelectField
              label="Bags"
              value={bag}
              onChange={(next) => setBag(next as BagId)}
              options={BAGS}
            />
            <NumberField
              label={`Price per ${by === "volume" ? volumeName : by === "weight" ? weightName : "bag"}`}
              prefix={symbol}
              hint="Optional"
              {...price.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
            <SegmentedControl
              label="Price goes by"
              options={
                bag === "none"
                  ? PRICES.filter(({ value }) => value !== "bag")
                  : PRICES
              }
              value={by}
              onChange={setPriceBy}
            />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              setDepthText("");
              setWeightText(undefined);
              surfaces.list.clear();
            }}
          />
        </>
      }
      results={
        answer && headline ? (
          <>
            <ResultHero
              label="Order"
              value={headline}
              note={`Includes ${extra.number ?? 0}% extra`}
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `${material.label}: ${headline}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy shopping list"
            />
          </>
        ) : (
          <ResultEmpty>
            {surfaces.area !== undefined && surfaces.area <= 0
              ? "You take away more than there is"
              : "Enter the area and the depth to see how much to order"}
          </ResultEmpty>
        )
      }
      working={
        answer &&
        volume !== undefined &&
        tons !== undefined && (
          <Working
            steps={[
              {
                label: "Area × depth",
                sum: `${formatArea(area ?? 0, unit)} × ${depth.value} ${isFeet ? "in" : "cm"}`,
                result: many(
                  volume / (1 + (extra.number ?? 0) / 100),
                  volumeName,
                  3,
                ),
              },
              {
                label: "Add the extra",
                sum: `+ ${extra.number ?? 0}%`,
                result: many(volume, volumeName, 3),
              },
              {
                label: "Weight",
                sum: `${formatNumber(roundTo(volume, 3), 3)} × ${formatNumber(weight.value ?? 0)} ${isFeet ? "lb ÷ 2,000" : "kg ÷ 1,000"}`,
                result: many(tons, weightName),
              },
            ]}
          />
        )
      }
    />
  );
};

export default GravelAndMulchCalculator;
