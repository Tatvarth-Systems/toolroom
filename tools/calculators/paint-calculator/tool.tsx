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
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber, roundTo } from "@/lib/money";

import {
  areaUnit,
  convertTyped,
  formatArea,
  METRES_PER_FOOT,
  ROOM_UNITS,
  toSquareMetres,
  type RoomUnit,
} from "../_kit/room";
import { paintNeeded, pickTins, roomArea } from "./logic";

const MODES = [
  { value: "room", label: "Measure a room" },
  { value: "area", label: "I know the area" },
] as const;

const COVERAGE_KINDS = [
  { value: "coat", label: "For one coat" },
  { value: "all", label: "For all coats" },
] as const;

const SIZE = { exclusiveMin: true, max: 10000 };
const COUNT = { max: 100, integer: true };

/** Paint calculator that measures a room and suggests tins to buy. */
const PaintCalculator = () => {
  const { currency, setCurrency, symbol, exact } = useCurrency();
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("room");
  const [unit, setUnit] = useState<RoomUnit>("ft");
  const [ceiling, setCeiling] = useState(false);
  const [coverageKind, setCoverageKind] =
    useState<(typeof COVERAGE_KINDS)[number]["value"]>("coat");
  const { figure, clear } = useFigures(
    {
      length: "12",
      width: "10",
      height: "10",
      doors: "1",
      windows: "1",
      area: "400",
      coats: "2",
      coverage: "120",
      price: "",
    },
    { doors: "0", windows: "0", coats: "2" },
  );
  const length = figure("length", SIZE);
  const width = figure("width", SIZE);
  const height = figure("height", SIZE);
  const area = figure("area", { exclusiveMin: true, max: 1e7 });
  const doors = figure("doors", COUNT);
  const windows = figure("windows", COUNT);
  const coats = figure("coats", { min: 1, max: 10, integer: true });
  const coverage = figure("coverage", { exclusiveMin: true, max: 10000 });
  const price = figure("price", { max: 1e6 });

  /** Switches between feet and metres, converting the sizes already typed. */
  const changeUnit = (next: RoomUnit) => {
    if (next === unit) return;
    setUnit(next);
    for (const { props } of [length, width, height])
      props.onChange(convertTyped(props.value, next));
    for (const { props } of [area, coverage])
      props.onChange(convertTyped(props.value, next, 2));
  };

  const scale = unit === "ft" ? METRES_PER_FOOT : 1;
  const room =
    mode === "room" &&
    length.number !== undefined &&
    width.number !== undefined &&
    height.number !== undefined &&
    !doors.error &&
    !windows.error
      ? roomArea(
          length.number * scale,
          width.number * scale,
          height.number * scale,
          doors.number ?? 0,
          windows.number ?? 0,
          ceiling,
        )
      : undefined;
  const surface =
    mode === "room"
      ? room?.total
      : area.number && toSquareMetres(area.number, unit);
  const coatCount = coats.number ?? 2;
  const litres =
    surface !== undefined &&
    surface > 0 &&
    coverage.number !== undefined &&
    !coats.error
      ? paintNeeded(
          surface,
          toSquareMetres(coverage.number, unit),
          coatCount,
          coverageKind === "coat",
        )
      : undefined;
  const tins = litres === undefined ? [] : pickTins(litres);
  const bought = tins.reduce((sum, tin) => sum + tin.size * tin.count, 0);
  const tinText = tins
    .map(({ size, count }) => `${count} × ${size} L`)
    .join(" + ");
  const showLitres = (value: number): string =>
    `${formatNumber(roundTo(value, 1), 1)} litres`;

  const rows =
    litres !== undefined && surface !== undefined
      ? [
          { label: "Tins to buy", value: tinText, strong: true },
          { label: "Area to paint", value: formatArea(surface, unit) },
          {
            label: "Left over for touch-ups",
            value: showLitres(bought - litres),
          },
          {
            label: "In US gallons",
            value: formatNumber(litres / 3.785411784),
          },
          ...(price.number
            ? [
                {
                  label: "Paint cost",
                  value: exact(bought * price.number),
                  strong: true,
                },
              ]
            : []),
        ]
      : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="flex flex-wrap gap-3">
            <SegmentedControl
              label="How to enter the area"
              options={MODES}
              value={mode}
              onChange={setMode}
            />
            <SegmentedControl
              label="Units"
              options={ROOM_UNITS}
              value={unit}
              onChange={changeUnit}
            />
          </div>
          {mode === "room" ? (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <NumberField
                  label="Room length"
                  suffix={unit}
                  {...length.props}
                />
                <NumberField
                  label="Room width"
                  suffix={unit}
                  {...width.props}
                />
                <NumberField
                  label="Wall height"
                  suffix={unit}
                  {...height.props}
                />
                <NumberField
                  label="Doors"
                  hint={unit === "ft" ? "3 × 7 ft each" : "About 2 sq m each"}
                  {...doors.props}
                />
                <NumberField
                  label="Windows"
                  hint={unit === "ft" ? "4 × 4 ft each" : "About 1.5 sq m each"}
                  {...windows.props}
                />
              </div>
              <Checkbox
                label="Paint the ceiling too"
                checked={ceiling}
                onChange={(event) => setCeiling(event.target.checked)}
              />
            </>
          ) : (
            <NumberField
              label="Area to paint"
              suffix={areaUnit(unit)}
              hint="Walls and ceiling, not the floor area"
              className="sm:max-w-60"
              {...area.props}
            />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Coats" {...coats.props} />
            <NumberField
              label={`Coverage per litre, in ${areaUnit(unit)}`}
              hint="Printed on the tin or the data sheet"
              {...coverage.props}
            />
            <NumberField
              label="Price per litre"
              prefix={symbol}
              hint="Optional"
              {...price.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions onClear={clear}>
            <p className="text-sm font-medium">The coverage figure is</p>
            <SegmentedControl
              label="The coverage figure is"
              options={COVERAGE_KINDS}
              value={coverageKind}
              onChange={setCoverageKind}
            />
          </FigureActions>
        </>
      }
      results={
        litres !== undefined ? (
          <>
            <ResultHero
              label="Paint you need"
              value={showLitres(litres)}
              note={`For ${coatCount} ${coatCount === 1 ? "coat" : "coats"}`}
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `Paint needed: ${showLitres(litres)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy shopping list"
            />
          </>
        ) : (
          <ResultEmpty>
            {surface !== undefined && surface <= 0
              ? "The doors and windows are larger than the walls"
              : "Enter the sizes to see how much paint to buy"}
          </ResultEmpty>
        )
      }
      working={
        litres !== undefined &&
        surface !== undefined && (
          <Working
            steps={[
              ...(room
                ? [
                    {
                      label: "Area of the four walls",
                      sum: `2 × (${length.number} + ${width.number}) × ${height.number}`,
                      result: formatArea(room.walls, unit),
                    },
                    ...(room.openings > 0
                      ? [
                          {
                            label: "Take away doors and windows",
                            sum: `${formatArea(room.walls, unit)} − ${formatArea(room.openings, unit)}`,
                            result: formatArea(
                              room.walls - room.openings,
                              unit,
                            ),
                          },
                        ]
                      : []),
                    ...(room.ceiling > 0
                      ? [
                          {
                            label: "Add the ceiling",
                            sum: `${formatArea(room.walls - room.openings, unit)} + ${formatArea(room.ceiling, unit)}`,
                            result: formatArea(room.total, unit),
                          },
                        ]
                      : []),
                  ]
                : []),
              {
                label: "Divide by the coverage",
                sum: `${formatArea(surface, unit)}${coverageKind === "coat" ? ` × ${coatCount} coats` : ""} ÷ ${coverage.number}`,
                result: showLitres(litres),
              },
              {
                label: "Round up to full tins",
                sum: tinText,
                result: showLitres(bought),
              },
            ]}
          />
        )
      }
    />
  );
};

export default PaintCalculator;
