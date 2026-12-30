import { bottleMolarity } from "../_kit/strengths";

export const TARGET_UNITS = [
  { value: "N", label: "N" },
  { value: "M", label: "M" },
  { value: "wv", label: "% w/v" },
  { value: "ww", label: "% w/w" },
] as const;

export type TargetUnit = (typeof TARGET_UNITS)[number]["value"];

export type AcidPlan = {
  /** mL of the solution from the bottle. */
  volume: number;
  /** Grams of the solution from the bottle. */
  weight: number;
  /** Grams of pure acid or base in it. */
  pure: number;
  /** Strength of the bottle in mol/L. */
  molarity: number;
  /** Grams of water to add; only for a target in percent by weight, where the total is a weight. */
  water?: number;
};

/**
 * Plans a dilution from a bottle labelled in percent by weight. `total` is mL of finished solution,
 * or grams when the target is in % w/w. Undefined when the target is stronger than the bottle.
 */
export const planAcid = ({
  percent,
  density,
  mass,
  equivalents,
  target,
  unit,
  total,
}: {
  percent: number;
  density: number;
  mass: number;
  equivalents: number;
  target: number;
  unit: TargetUnit;
  total: number;
}): AcidPlan | undefined => {
  const molarity = bottleMolarity(percent, density, mass);
  const pure =
    unit === "N"
      ? (target / equivalents) * (total / 1000) * mass
      : unit === "M"
        ? target * (total / 1000) * mass
        : (target / 100) * total;
  const weight = (pure * 100) / percent;
  const volume = weight / density;
  const isTooStrong = (unit === "ww" ? weight : volume) > total * (1 + 1e-9);
  return isTooStrong
    ? undefined
    : {
        volume,
        weight,
        pure,
        molarity,
        water: unit === "ww" ? total - weight : undefined,
      };
};
