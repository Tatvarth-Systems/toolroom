"use client";

import { useState } from "react";

import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber, readNumber, roundTo } from "@/lib/money";

import {
  BODY_UNITS,
  fromFeetInches,
  KG_PER_POUND,
  toFeetInches,
  type BodyUnits,
} from "./body-units";

type BodyText = {
  cm: string;
  kg: string;
  feet: string;
  inches: string;
  pounds: string;
};

const BLANK: BodyText = { cm: "", kg: "", feet: "", inches: "", pounds: "" };

/** Keeps a height and weight typed in metric or imperial units, and reads them as centimetres and kilograms. */
export const useBody = (example: { cm: string; kg: string }) => {
  const [units, setUnits] = useState<BodyUnits>("metric");
  const [text, setText] = useState<BodyText>({ ...BLANK, ...example });
  const metric = units === "metric";

  const read = {
    cm: readNumber(text.cm, { min: 100, max: 250 }),
    kg: readNumber(text.kg, { min: 20, max: 400 }),
    feet: readNumber(text.feet, { min: 3, max: 8, integer: true }),
    inches: readNumber(text.inches, { max: 12, exclusiveMax: true }),
    pounds: readNumber(text.pounds, { min: 44, max: 880 }),
  };
  const height = metric
    ? read.cm.value
    : read.feet.value === undefined || read.inches.error
      ? undefined
      : fromFeetInches(read.feet.value, read.inches.value ?? 0);
  const weight = metric
    ? read.kg.value
    : read.pounds.value === undefined
      ? undefined
      : read.pounds.value * KG_PER_POUND;

  /** Changes the units and carries the same height and weight over. */
  const changeUnits = (next: BodyUnits) => {
    if (next === units) return;
    setUnits(next);
    if (next === "metric") {
      setText({
        ...BLANK,
        cm: height === undefined ? "" : String(roundTo(height, 1)),
        kg: weight === undefined ? "" : String(roundTo(weight, 1)),
      });
      return;
    }
    const tall = height === undefined ? undefined : toFeetInches(height);
    setText({
      ...BLANK,
      feet: tall ? String(tall.feet) : "",
      inches: tall ? String(tall.inches) : "",
      pounds:
        weight === undefined ? "" : String(roundTo(weight / KG_PER_POUND, 1)),
    });
  };

  return {
    units,
    changeUnits,
    text,
    read,
    /** Centimetres, once readable. */
    height,
    /** Kilograms, once readable. */
    weight,
    change: (patch: Partial<BodyText>) =>
      setText((current) => ({ ...current, ...patch })),
    clear: () => setText(BLANK),
    /** Writes a weight given in kilograms in the chosen units. */
    showWeight: (kg: number): string =>
      metric
        ? `${formatNumber(roundTo(kg, 1), 1)} kg`
        : `${formatNumber(roundTo(kg / KG_PER_POUND, 1), 1)} lb`,
  };
};

/** Picks between metric and imperial body measurements. */
export const BodyUnitPicker = ({
  body,
}: {
  body: ReturnType<typeof useBody>;
}) => (
  <SegmentedControl
    label="Units"
    options={BODY_UNITS}
    value={body.units}
    onChange={body.changeUnits}
  />
);

/** The height and weight fields for the chosen units. */
export const BodyFields = ({ body }: { body: ReturnType<typeof useBody> }) => {
  const { units, text, read, change } = body;
  return units === "metric" ? (
    <>
      <NumberField
        label="Height"
        suffix="cm"
        value={text.cm}
        error={read.cm.error}
        onChange={(cm) => change({ cm })}
      />
      <NumberField
        label="Weight"
        suffix="kg"
        value={text.kg}
        error={read.kg.error}
        onChange={(kg) => change({ kg })}
      />
    </>
  ) : (
    <>
      <div className="grid grid-cols-2 gap-3">
        <NumberField
          label="Height, feet"
          suffix="ft"
          value={text.feet}
          error={read.feet.error}
          onChange={(feet) => change({ feet })}
        />
        <NumberField
          label="Inches"
          suffix="in"
          value={text.inches}
          error={read.inches.error}
          onChange={(inches) => change({ inches })}
        />
      </div>
      <NumberField
        label="Weight"
        suffix="lb"
        value={text.pounds}
        error={read.pounds.error}
        onChange={(pounds) => change({ pounds })}
      />
    </>
  );
};
