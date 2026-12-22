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
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { formatNumber, readNumber, roundTo } from "@/lib/money";

import {
  convertTyped,
  formatArea,
  ROOM_UNITS,
  toSquareMetres,
  type RoomUnit,
} from "../_kit/room";
import { AddRow, RowCard, useRows } from "../_kit/rows";
import { countTiles, TILE_SIZES } from "./logic";

const SIZE = { exclusiveMin: true, max: 10000 };

type Surface = { length: string; width: string };

/** Tile calculator for floors and walls, counting boxes and an allowance for waste. */
const TileCalculator = () => {
  const { currency, setCurrency, symbol, exact } = useCurrency();
  const [unit, setUnit] = useState<RoomUnit>("ft");
  const [tile, setTile] = useState("600x600");
  const surfaces = useRows<Surface>(
    [{ length: "12", width: "10" }],
    { length: "", width: "" },
    12,
  );
  const { figure, clear } = useFigures(
    {
      tileLength: "600",
      tileWidth: "600",
      gap: "2",
      waste: "10",
      box: "4",
      price: "",
    },
    { gap: "2", waste: "10" },
  );
  const custom = tile === "custom";
  const tileLength = figure("tileLength", { min: 10, max: 5000 });
  const tileWidth = figure("tileWidth", { min: 10, max: 5000 });
  const gap = figure("gap", { max: 50 });
  const waste = figure("waste", { max: 100 });
  const box = figure("box", { min: 1, max: 1000, integer: true });
  const price = figure("price", { max: 1e9 });

  /** Switches between feet and metres, converting the sizes already typed. */
  const changeUnit = (next: RoomUnit) => {
    if (next === unit) return;
    setUnit(next);
    for (const row of surfaces.rows)
      surfaces.change(row.id, {
        length: convertTyped(row.length, next),
        width: convertTyped(row.width, next),
      });
  };

  const read = surfaces.rows.map((row) => ({
    length: readNumber(row.length, SIZE),
    width: readNumber(row.width, SIZE),
  }));
  const areas = read.map(({ length, width }) =>
    length.value !== undefined && width.value !== undefined
      ? toSquareMetres(length.value * width.value, unit)
      : 0,
  );
  const area = areas.reduce((sum, value) => sum + value, 0);
  const [sideA, sideB] = custom
    ? [tileLength.number, tileWidth.number]
    : tile.split("x").map(Number);
  const answer =
    area > 0 &&
    read.every(({ length, width }) => !length.error && !width.error) &&
    sideA !== undefined &&
    sideB !== undefined &&
    !gap.error &&
    !waste.error &&
    !box.error
      ? countTiles({
          area,
          tileLength: sideA,
          tileWidth: sideB,
          gap: gap.number ?? 0,
          wastePercent: waste.number ?? 0,
          tilesPerBox: box.number,
        })
      : undefined;
  const cost =
    answer && price.number
      ? price.number * (answer.boxes ?? answer.bought)
      : undefined;
  const boxed = (count: number): string =>
    `${formatNumber(count)} ${count === 1 ? "box" : "boxes"}`;

  const rows = answer
    ? [
        { label: "Area to cover", value: formatArea(area, unit) },
        ...(answer.boxes
          ? [
              { label: "Tiles needed", value: formatNumber(answer.tiles) },
              {
                label: "Tiles in those boxes",
                value: formatNumber(answer.bought),
              },
            ]
          : []),
        {
          label: "Spare, before cuts and breakage",
          value: `${formatNumber(Math.max(0, answer.bought - Math.ceil(answer.exact - 1e-9)))} tiles`,
        },
        {
          label: "Tile area you buy",
          value: formatArea(answer.boughtArea, unit),
        },
        ...(cost
          ? [{ label: "Tile cost", value: exact(cost), strong: true }]
          : []),
      ]
    : [];
  const headline =
    answer &&
    (answer.boxes
      ? boxed(answer.boxes)
      : `${formatNumber(answer.tiles)} tiles`);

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
              {surfaces.rows.map((row, index) => (
                <RowCard
                  key={row.id}
                  title={`Floor or wall ${index + 1}`}
                  onRemove={
                    surfaces.rows.length > 1
                      ? () => surfaces.remove(row.id)
                      : undefined
                  }
                >
                  <div className="grid grid-cols-2 gap-3">
                    <NumberField
                      label="Length"
                      suffix={unit}
                      value={row.length}
                      error={read[index].length.error}
                      onChange={(length) => surfaces.change(row.id, { length })}
                    />
                    <NumberField
                      label="Width or height"
                      suffix={unit}
                      value={row.width}
                      error={read[index].width.error}
                      onChange={(width) => surfaces.change(row.id, { width })}
                    />
                  </div>
                </RowCard>
              ))}
            </ul>
            <AddRow disabled={surfaces.full} onClick={() => surfaces.add()}>
              Add another area
            </AddRow>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="tile-size" label="Tile size">
              <Select
                id="tile-size"
                value={tile}
                onChange={(event) => setTile(event.target.value)}
                className="h-10 w-full"
              >
                {TILE_SIZES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            {custom && (
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  label="Tile length"
                  suffix="mm"
                  {...tileLength.props}
                />
                <NumberField
                  label="Tile width"
                  suffix="mm"
                  {...tileWidth.props}
                />
              </div>
            )}
            <NumberField label="Gap between tiles" suffix="mm" {...gap.props} />
            <NumberField
              label="Extra for waste"
              suffix="%"
              hint="10 for straight rows, 15 or more for diagonal"
              {...waste.props}
            />
            <NumberField
              label="Tiles in a box"
              hint="Leave blank if sold singly"
              {...box.props}
            />
            <NumberField
              label={box.number ? "Price per box" : "Price per tile"}
              prefix={symbol}
              hint="Optional"
              {...price.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              surfaces.clear();
            }}
          />
        </>
      }
      results={
        answer && headline ? (
          <>
            <ResultHero
              label="Buy"
              value={headline}
              note={`Includes ${waste.number ?? 0}% extra for cuts and breakage`}
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `Buy: ${headline}`,
                `Tile size: ${sideA} × ${sideB} mm`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy shopping list"
            />
          </>
        ) : (
          <ResultEmpty>
            Enter the sizes to see how many tiles to buy
          </ResultEmpty>
        )
      }
      working={
        answer && (
          <Working
            steps={[
              {
                label: "Area one tile covers, with its gap",
                sum: `(${sideA} + ${gap.number ?? 0}) × (${sideB} + ${gap.number ?? 0}) mm`,
                result: `${formatNumber(roundTo(answer.each, 4), 4)} sq m`,
              },
              {
                label: "Tiles to fill the area",
                sum: `${formatNumber(roundTo(area, 2))} sq m ÷ ${formatNumber(roundTo(answer.each, 4), 4)}`,
                result: formatNumber(answer.exact, 1),
              },
              {
                label: "Add the extra and round up",
                sum: `${formatNumber(answer.exact, 1)} + ${waste.number ?? 0}%`,
                result: `${formatNumber(answer.tiles)} tiles`,
              },
              ...(answer.boxes
                ? [
                    {
                      label: "Round up to full boxes",
                      sum: `${formatNumber(answer.tiles)} ÷ ${box.number}`,
                      result: boxed(answer.boxes),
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

export default TileCalculator;
