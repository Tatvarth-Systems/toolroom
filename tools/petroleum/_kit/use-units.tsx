"use client";

import { useState } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  formatNumber,
  parseAmount,
  readNumber,
  type NumberRules,
} from "@/lib/money";

import {
  DIMENSIONS,
  fromBase,
  SYSTEMS,
  toBase,
  type Dimension,
  type System,
} from "./units";

type Example = Readonly<Record<string, readonly [string, Dimension?]>>;

/** Writes a converted figure for a field, short enough to read and exact enough to keep. */
const tidy = (value: number): string => String(Number(value.toPrecision(5)));

/**
 * Keeps typed figures with their units. Changing the system converts what is in the fields. Numbers
 * come back in metric units, and limits in `rules` are metric too.
 */
export const useUnits = <E extends Example>(
  example: E,
  /** Called before the units change, for figures that a tool keeps itself. */
  onChange?: (from: System, to: System) => void,
) => {
  type Key = keyof E & string;
  const [system, setSystem] = useState<System>("bar");
  const [typed, setTyped] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(example).map(([key, [value]]) => [key, value]),
    ),
  );

  /** Changes the units and converts every figure that can be read. */
  const change = (next: System) => {
    onChange?.(system, next);
    setTyped((current) =>
      Object.fromEntries(
        Object.entries(current).map(([key, text]) => {
          const dimension = example[key][1];
          const value = parseAmount(text);
          if (
            !dimension ||
            value === undefined ||
            DIMENSIONS[dimension][next] === DIMENSIONS[dimension][system]
          )
            return [key, text];
          return [
            key,
            tidy(fromBase(toBase(value, dimension, system), dimension, next)),
          ];
        }),
      ),
    );
    setSystem(next);
  };

  /** Reads a field and prepares the props of its input. */
  const figure = (key: Key, rules: NumberRules = {}) => {
    const dimension = example[key][1];
    /** Writes a limit in the visitor's unit. */
    const limit = (value?: number) =>
      value === undefined || !dimension
        ? value
        : Number(fromBase(value, dimension, system).toPrecision(4));
    const { value, error } = readNumber(typed[key], {
      ...rules,
      min: limit(rules.min ?? (dimension === "temperature" ? -50 : 0)),
      max: limit(rules.max),
    });
    return {
      number:
        value === undefined || !dimension
          ? value
          : toBase(value, dimension, system),
      props: {
        value: typed[key],
        error,
        ...(dimension && { suffix: DIMENSIONS[dimension][system].symbol }),
        onChange: (next: string) =>
          setTyped((current) => ({ ...current, [key]: next })),
      },
    };
  };

  /** Writes a metric figure in the visitor's unit. */
  const show = (value: number, dimension: Dimension, decimals = 2): string =>
    `${formatNumber(fromBase(value, dimension, system), decimals)} ${DIMENSIONS[dimension][system].symbol}`;

  /** Writes a metric figure without its unit, for tables. */
  const bare = (value: number, dimension: Dimension, decimals = 2): string =>
    formatNumber(fromBase(value, dimension, system), decimals);

  /** Empties all fields. */
  const clear = () =>
    setTyped(Object.fromEntries(Object.keys(example).map((key) => [key, ""])));

  return {
    system,
    figure,
    show,
    bare,
    clear,
    /** Puts a metric figure into a field. */
    put: (key: Key, value: number) => {
      const dimension = example[key][1];
      setTyped((current) => ({
        ...current,
        [key]: tidy(dimension ? fromBase(value, dimension, system) : value),
      }));
    },
    symbol: (dimension: Dimension): string =>
      DIMENSIONS[dimension][system].symbol,
    picker: (
      <SegmentedControl
        label="Units"
        options={SYSTEMS}
        value={system}
        onChange={change}
        className="flex-wrap"
      />
    ),
  };
};

export type Units = ReturnType<typeof useUnits>;
