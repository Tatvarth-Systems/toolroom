import { hoopPressure } from "../_kit/pipes";

/** The added flow stress of the modified method: 10,000 psi in MPa. */
const FLOW = 68.95;

export type Defect = {
  /** Outside diameter and nominal wall in mm. */
  diameter: number;
  wall: number;
  /** SMYS in MPa. */
  yield: number;
  factor: number;
  /** Deepest metal loss and its length along the pipe, in mm. */
  depth: number;
  length: number;
};

/**
 * Finds the pressure in bar that a corroded pipe may carry, by the original method (ASME B31G-1991,
 * parts 2 and 4) and by the modified one (0.85dL, three-term bulging factor). The manual starts from
 * the MAOP when that is above the design pressure. This starts from the design pressure in every case,
 * so that a high MAOP can't raise the result.
 */
export const corrodedStrength = ({
  diameter,
  wall,
  yield: strength,
  factor,
  depth,
  length,
}: Defect) => {
  const share = depth / wall;
  const design = hoopPressure(strength * factor, diameter, wall);
  const a = (0.893 * length) / Math.sqrt(diameter * wall);
  const reduced =
    a <= 4
      ? 1.1 *
        design *
        ((1 - (2 / 3) * share) /
          (1 - ((2 / 3) * share) / Math.sqrt(a ** 2 + 1)))
      : 1.1 * design * (1 - share);
  const z = length ** 2 / (diameter * wall);
  const bulge =
    z <= 50 ? Math.sqrt(1 + 0.6275 * z - 0.003375 * z ** 2) : 0.032 * z + 3.3;
  const failure =
    (hoopPressure(strength + FLOW, diameter, wall) * (1 - 0.85 * share)) /
    (1 - (0.85 * share) / bulge);
  return {
    share,
    design,
    a,
    bulge,
    /** By the original method; pits up to 10% deep don't lower the pressure. */
    original: share <= 0.1 ? design : Math.min(design, reduced),
    failure,
    modified: share <= 0.1 ? design : Math.min(design, failure * factor),
    verdict: (share <= 0.1 ? "shallow" : share >= 0.8 ? "deep" : "between") as
      "shallow" | "deep" | "between",
  };
};

/** Finds the longest corrosion in mm that needs no lower pressure at this depth (part 2); nothing means any length. */
export const longestAllowed = ({
  diameter,
  wall,
  depth,
}: Pick<Defect, "diameter" | "wall" | "depth">): number | undefined => {
  const share = depth / wall;
  if (share <= 0.1) return undefined;
  const b =
    share <= 0.175
      ? 4
      : Math.min(4, Math.sqrt((share / (1.1 * share - 0.15)) ** 2 - 1));
  return 1.12 * b * Math.sqrt(diameter * wall);
};
