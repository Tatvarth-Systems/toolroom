"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";
import { formatFixed } from "@/tools/chemistry/_kit/amounts";

import {
  densityAt15,
  expansion,
  fromApi,
  fromRelative,
  FUELS,
  glassFactor,
  LIMITS,
  readingAt,
  toApi,
  toKilograms,
  TOLERANCE,
  volumeFactor,
} from "./logic";

type Mode = "to15" | "from15" | "api";

const MODES = [
  { value: "to15", label: "Reading to 15°C" },
  { value: "from15", label: "15°C to a reading" },
  { value: "api", label: "API gravity" },
] as const;

const SCALES = [
  { value: "api", label: "API gravity" },
  { value: "relative", label: "Specific gravity 60/60°F" },
  { value: "density", label: "Density at 15°C" },
] as const;

type Scale = (typeof SCALES)[number]["value"];

const FuelDensityCalculator = () => {
  const [mode, setMode] = useState<Mode>("to15");
  const [fuelId, setFuelId] = useState("petrol");
  const [isGlass, setIsGlass] = useState(true);
  const [scale, setScale] = useState<Scale>("api");
  const { figure, clear } = useFigures({
    observed: "730",
    celsius: "32",
    invoice: "744.5",
    litres: "",
    at15: "745",
    now: "32",
    gravity: "58",
  });

  const fuel = FUELS.find(({ value }) => value === fuelId)!;
  const { table, range } = fuel;
  const { least, most } = LIMITS[table];
  const heat = { min: LIMITS.coldest, max: LIMITS.hottest };
  const observed = figure("observed", { exclusiveMin: true });
  const celsius = figure(mode === "from15" ? "now" : "celsius", heat);
  const invoice = figure("invoice", { exclusiveMin: true });
  const litres = figure("litres", { exclusiveMin: true });
  const given = figure("at15", { exclusiveMin: true });
  const gravity = figure("gravity", {
    exclusiveMin: scale !== "api",
    min: scale === "api" ? -10 : 0,
    max: scale === "api" ? 100 : undefined,
  });

  /** Reads a density in kg/m³ from either way of writing it, with a message if the tables don't cover it. */
  const readDensity = (field: { number?: number; error?: string }) => {
    const value =
      field.number === undefined ? undefined : toKilograms(field.number);
    const isOut = value !== undefined && (value < least || value > most);
    return {
      value: isOut ? undefined : value,
      error:
        field.error ??
        (isOut
          ? `The tables cover ${formatNumber(least, 1)} to ${formatNumber(most, 1)} kg/m³`
          : undefined),
    };
  };
  const reading = readDensity(observed);
  const billed = readDensity(invoice);
  const typed15 = readDensity(given);
  const typedGravity = readDensity(gravity);

  const fromGravity =
    gravity.number === undefined || gravity.error
      ? undefined
      : scale === "density"
        ? typedGravity.value
        : fromRelative(
            scale === "api" ? fromApi(gravity.number) : gravity.number,
            table,
          );
  const found =
    mode === "to15"
      ? reading.value !== undefined && celsius.number !== undefined
        ? densityAt15(reading.value, celsius.number, table, isGlass)
        : undefined
      : mode === "from15"
        ? typed15.value
        : fromGravity;
  const isCovered = found !== undefined && found >= least && found <= most;
  const at15 = isCovered ? found : undefined;
  const degrees = celsius.number;
  const factor =
    at15 && degrees !== undefined && mode !== "api"
      ? volumeFactor(at15, degrees, table)
      : undefined;
  const expected =
    at15 && degrees !== undefined && mode === "from15"
      ? readingAt(at15, degrees, table, isGlass)
      : undefined;
  const oil = at15 ? toApi(at15, table) : undefined;
  /** Compared as they are written, to one decimal. */
  const difference =
    mode === "to15" && at15 && billed.value !== undefined
      ? Math.round((Math.round(at15 * 10) / 10 - billed.value) * 10) / 10
      : undefined;
  const signed = (value: number): string =>
    `${value > 0 ? "+" : value < 0 ? "−" : ""}${formatFixed(Math.abs(value), 1)}`;

  const checks: Check[] = [
    ...(difference === undefined
      ? []
      : [
          {
            level:
              Math.abs(difference) <= TOLERANCE
                ? ("good" as const)
                : ("missing" as const),
            text: `${signed(difference)} kg/m³ against the invoice. Indian oil companies allow ±${formatFixed(TOLERANCE, 1)} at 15°C.`,
          },
        ]),
    ...(at15 && range && mode !== "api"
      ? [
          at15 >= range[0] && at15 <= range[1]
            ? {
                level: "good" as const,
                text: `Inside the Indian range of ${range[0]} to ${range[1]} kg/m³ for this fuel.`,
              }
            : {
                level: "advice" as const,
                text: `Outside the Indian range of ${range[0]} to ${range[1]} kg/m³ for this fuel. Check the reading and the fuel you chose.`,
              },
        ]
      : []),
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What to work out"
            options={MODES}
            value={mode}
            onChange={setMode}
            className="flex-wrap"
          />
          <SelectField
            label="Fuel"
            value={fuelId}
            onChange={setFuelId}
            options={FUELS}
          />
          {mode === "to15" && (
            <>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <NumberField
                  label="Density you read"
                  {...observed.props}
                  error={reading.error}
                  suffix="kg/m³"
                  hint="Also as 0.730"
                />
                <NumberField
                  label="Temperature of the fuel"
                  {...celsius.props}
                  suffix="°C"
                  allowNegative
                  hint="In the jar, at the same moment"
                />
                <NumberField
                  label="Invoice density at 15°C (optional)"
                  {...invoice.props}
                  error={billed.error}
                  suffix="kg/m³"
                />
                <NumberField
                  label="Volume (optional)"
                  {...litres.props}
                  suffix="L"
                  hint="At the temperature above"
                />
              </div>
            </>
          )}
          {mode === "from15" && (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Density at 15°C"
                {...given.props}
                error={typed15.error}
                suffix="kg/m³"
                hint="From the invoice. Also as 0.745"
              />
              <NumberField
                label="Temperature of the fuel"
                {...celsius.props}
                suffix="°C"
                allowNegative
              />
            </div>
          )}
          {mode === "api" && (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <SelectField
                label="You have"
                value={scale}
                onChange={(next) => setScale(next as Scale)}
                options={SCALES}
              />
              <NumberField
                label="Value"
                {...gravity.props}
                error={scale === "density" ? typedGravity.error : gravity.error}
                suffix={
                  scale === "api"
                    ? "°API"
                    : scale === "density"
                      ? "kg/m³"
                      : undefined
                }
                allowNegative={scale === "api"}
              />
            </div>
          )}
          <FigureActions onClear={clear}>
            {mode !== "api" && (
              <Checkbox
                label="Read with a glass hydrometer"
                checked={isGlass}
                onChange={(event) => setIsGlass(event.target.checked)}
              />
            )}
          </FigureActions>
        </>
      }
      results={
        at15 && oil ? (
          <>
            {mode === "from15" && expected ? (
              <ResultHero
                label={`Reading to expect at ${formatNumber(degrees ?? 0, 1)}°C`}
                value={`${formatFixed(expected, 1)} kg/m³`}
                note={`For fuel with ${formatFixed(at15, 1)} kg/m³ at 15°C`}
              />
            ) : (
              mode !== "from15" && (
                <ResultHero
                  label={
                    mode === "api" && scale === "density"
                      ? "API gravity"
                      : "Density at 15°C"
                  }
                  value={
                    mode === "api" && scale === "density"
                      ? `${formatFixed(oil.api, 1)}°API`
                      : `${formatFixed(at15, 1)} kg/m³`
                  }
                  tone={
                    difference === undefined
                      ? "default"
                      : Math.abs(difference) <= TOLERANCE
                        ? "good"
                        : "bad"
                  }
                />
              )
            )}
            {(mode !== "from15" || expected) && (
              <>
                <CheckList checks={checks} />
                <ResultRows
                  rows={[
                    ...(factor
                      ? [
                          {
                            label: "Volume factor to 15°C",
                            value: formatFixed(factor, 4),
                          },
                        ]
                      : []),
                    ...(mode === "to15" && factor && litres.number
                      ? [
                          {
                            label: "Volume at 15°C",
                            value: `${formatNumber(litres.number * factor, 1)} L`,
                          },
                          {
                            label: "Mass",
                            value: `${formatNumber((litres.number * factor * at15) / 1000, 1)} kg`,
                          },
                        ]
                      : []),
                    ...(mode === "api" && scale === "density"
                      ? []
                      : [
                          {
                            label: "API gravity",
                            value: `${formatFixed(oil.api, 1)}°`,
                          },
                        ]),
                    {
                      label: "Specific gravity 60/60°F",
                      value: formatFixed(oil.relative, 4),
                    },
                    ...(mode === "api"
                      ? [
                          {
                            label: "US barrels in a tonne",
                            value: formatNumber(oil.barrels, 2),
                          },
                        ]
                      : []),
                  ]}
                />
              </>
            )}
            {mode === "from15" && !expected && (
              <ResultEmpty>Enter the temperature of the fuel</ResultEmpty>
            )}
            <p className="text-sm leading-relaxed text-muted">
              Beta: follows the equations of the 1980 tables without their
              rounding, so the last digit can differ. For a dispute, use the
              printed table 53B.
            </p>
          </>
        ) : (
          <ResultEmpty>
            {found !== undefined && !isCovered
              ? "The petroleum tables don't cover this density"
              : mode === "api"
                ? "Enter a value to convert it"
                : "Enter the density and the temperature"}
          </ResultEmpty>
        )
      }
      working={
        at15 &&
        factor &&
        degrees !== undefined && (
          <Working
            steps={[
              ...(isGlass && mode === "to15"
                ? [
                    {
                      label: "Reading, corrected for the glass",
                      sum: `${formatNumber(reading.value ?? 0, 2)} × ${formatFixed(glassFactor(degrees), 6)}`,
                      result: `${formatNumber((reading.value ?? 0) * glassFactor(degrees), 2)} kg/m³`,
                    },
                  ]
                : []),
              {
                label: "Expansion for each °C",
                sum: `for ${formatFixed(at15, 1)} kg/m³ at 15°C`,
                result: formatNumber(expansion(at15, table), 7),
              },
              {
                label: "Volume factor",
                sum: `e^(−α × ΔT × (1 + 0.8 × α × ΔT)), ΔT = ${formatNumber(degrees - 15, 2)}`,
                result: formatFixed(factor, 5),
              },
              mode === "to15"
                ? {
                    label: "Density at 15°C",
                    sum: `${formatNumber((reading.value ?? 0) * (isGlass ? glassFactor(degrees) : 1), 2)} ÷ ${formatFixed(factor, 5)}`,
                    result: `${formatFixed(at15, 1)} kg/m³`,
                  }
                : {
                    label: "Reading to expect",
                    sum: `${formatFixed(at15, 1)} × ${formatFixed(factor, 5)}${isGlass ? ` ÷ ${formatFixed(glassFactor(degrees), 6)}` : ""}`,
                    result: `${formatFixed(expected ?? 0, 1)} kg/m³`,
                  },
            ]}
          />
        )
      }
    />
  );
};

export default FuelDensityCalculator;
