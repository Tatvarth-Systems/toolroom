"use client";

import { useState } from "react";

import { useFigures } from "@/components/tool/figures";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { densityAt15, LIMITS, type FuelTable } from "./volume-correction";

const TABLES = [
  { value: "products", label: "Petrol, diesel or other" },
  { value: "crude", label: "Crude oil" },
] as const;

const BASES = [
  { value: "at15", label: "Density at 15°C" },
  { value: "read", label: "Hydrometer reading" },
] as const;

/** Limits for a temperature field, as far as the tables go. */
export const TEMPERATURE = { min: LIMITS.coldest, max: LIMITS.hottest };

/** Asks for the density of a liquid in one of two ways and gives it at 15°C in kg/m³. */
export const useDensity = (example: string) => {
  const [table, setTable] = useState<FuelTable>("products");
  const [basis, setBasis] = useState<"at15" | "read">("at15");
  const { figure, clear } = useFigures({ density: example, celsius: "30" });
  const density = figure("density", { exclusiveMin: true, max: 1200 });
  const celsius = figure("celsius", TEMPERATURE);
  // Both 745 and 0.745 are common ways to write it.
  const kilograms =
    density.number !== undefined && density.number < 2
      ? density.number * 1000
      : density.number;
  const { least, most } = LIMITS[table];
  const isRough =
    kilograms !== undefined && (kilograms < least - 60 || kilograms > most);
  const found =
    kilograms === undefined || isRough
      ? undefined
      : basis === "at15"
        ? kilograms
        : celsius.number === undefined
          ? undefined
          : densityAt15(kilograms, celsius.number, table);
  const at15 =
    found !== undefined && found >= least && found <= most ? found : undefined;
  const isOutside = isRough || (found !== undefined && at15 === undefined);

  return {
    at15,
    table,
    basis,
    clear,
    fields: (
      <div className="grid items-start gap-3 sm:grid-cols-2">
        <SelectField
          label="Product"
          value={table}
          onChange={(value) => setTable(value as FuelTable)}
          options={TABLES}
        />
        <SelectField
          label="You have"
          value={basis}
          onChange={(value) => setBasis(value as "at15" | "read")}
          options={BASES}
        />
        <NumberField
          label={basis === "at15" ? "Density at 15°C" : "Hydrometer reading"}
          suffix="kg/m³"
          hint={
            basis === "read" && at15
              ? `${formatNumber(at15, 1)} kg/m³ at 15°C`
              : undefined
          }
          {...density.props}
          error={
            density.props.error ??
            (isOutside
              ? `The tables cover ${formatNumber(least)} to ${formatNumber(most)} at 15°C`
              : undefined)
          }
        />
        {basis === "read" && (
          <NumberField
            label="Temperature in the jar"
            suffix="°C"
            allowNegative
            {...celsius.props}
          />
        )}
      </div>
    ),
  };
};
