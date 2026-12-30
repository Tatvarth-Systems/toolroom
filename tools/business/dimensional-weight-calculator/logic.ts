import { KG_PER_LB, roundUp } from "../_shipping/units";

/** Inches with pounds, or centimeters with kilograms. */
export type System = "us" | "metric";

export type Rule = {
  value: string;
  label: string;
  /** Cubic inches that count as one pound. */
  inches: number;
  /** Cubic centimeters that count as one kilogram. */
  cm: number;
  /** Cubic inches a parcel may have before its size counts at all. */
  freeUpTo?: number;
  /** The most pounds the size alone can come to. */
  most?: number;
  /** Rules exist in inches and pounds only. */
  inchesOnly?: boolean;
  /** The whole shipment is measured together, without rounding each side. */
  together?: boolean;
};

/**
 * Checked on 29 December 2026. USPS: Domestic Mail Manual 123 and 223, as revised on 12 July 2026
 * (divisor 139, sides rounded up, over 1,728 cubic inches, at most 70 lb). UPS: ups.com, shipping
 * dimensions and weight (139 and 166, sides rounded up, read again on 30 December), and its freight
 * calculator for the metric pair. DHL Express: dhl.com.
 * FedEx: Service Guide 2026 (139, any fraction of an inch rounded up). Air freight: the usual 6,000 of IATA.
 */
export const RULES: readonly Rule[] = [
  { value: "ups", label: "UPS, account rates", inches: 139, cm: 5000 },
  { value: "fedex", label: "FedEx", inches: 139, cm: 5000 },
  {
    value: "usps",
    label: "USPS",
    inches: 139,
    cm: 5000,
    freeUpTo: 1728,
    most: 70,
    inchesOnly: true,
  },
  { value: "dhl", label: "DHL Express", inches: 139, cm: 5000 },
  {
    value: "ups-retail",
    label: "UPS, retail counter rates (US)",
    inches: 166,
    cm: 6000,
    inchesOnly: true,
  },
  {
    value: "air",
    label: "Air freight (IATA)",
    inches: 166,
    cm: 6000,
    together: true,
  },
];

export type Parcel = {
  length: number;
  width: number;
  height: number;
  /** Weight of one parcel on the scale. */
  weight: number;
  count: number;
  system: System;
};

export type Billed = {
  unit: "lb" | "kg";
  divisor: number;
  /** Sides after rounding, in the rule's own unit. */
  sides: readonly [number, number, number];
  /** Volume of one parcel from those sides. */
  volume: number;
  /** Weight from the size, before and after rounding; 0 when the size doesn't count. */
  sizeExact: number;
  size: number;
  /** Weight on the scale, rounded as the carrier does. */
  actual: number;
  /** What one parcel is charged as; for freight, the whole shipment. */
  each: number;
  total: number;
  /** Whether the size decides the charge. */
  bySize: boolean;
};

/** Works out what a carrier charges a parcel as: the higher of its weight and the weight of its size. */
export const billParcel = (rule: Rule, parcel: Parcel): Billed => {
  const convert = rule.inchesOnly && parcel.system === "metric";
  const unit = rule.inchesOnly || parcel.system === "us" ? "lb" : "kg";
  const divisor = unit === "lb" ? rule.inches : rule.cm;
  const step = unit === "lb" ? 1 : 0.5;
  /** Puts a side in the rule's unit and rounds it up to a whole inch or centimeter. */
  const side = (value: number): number => {
    const own = convert ? value / 2.54 : value;
    return rule.together ? own : roundUp(own);
  };
  const sides = [
    side(parcel.length),
    side(parcel.width),
    side(parcel.height),
  ] as const;
  const volume = sides[0] * sides[1] * sides[2];
  const weight = convert ? parcel.weight / KG_PER_LB : parcel.weight;
  const pieces = rule.together ? parcel.count : 1;
  const counts = volume > (rule.freeUpTo ?? 0);
  const sizeExact = counts ? (volume * pieces) / divisor : 0;
  const size = Math.min(roundUp(sizeExact, step), rule.most ?? Infinity);
  const actual = roundUp(weight * pieces, step);
  const each = Math.max(size, actual);
  return {
    unit,
    divisor,
    sides,
    volume,
    sizeExact,
    size,
    actual,
    each,
    total: rule.together ? each : each * parcel.count,
    bySize: size > actual,
  };
};

/** Finds the largest volume a parcel can have before its size costs more than its weight. */
export const freeVolume = (rule: Rule, billed: Billed): number =>
  Math.max(billed.actual * billed.divisor, rule.freeUpTo ?? 0);
