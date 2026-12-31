/** Ends of a lying tank. The depth of one end is a share of the diameter. */
export const ENDS = [
  { value: "flat", label: "Flat", depth: 0 },
  // ASME flanged and dished ends (crown as wide as the tank, knuckle 6%) hold 0.081 D³ each, by integration.
  { value: "dished", label: "Dished", depth: 0.081 * (6 / Math.PI) },
  { value: "elliptical", label: "Elliptical, 2:1", depth: 0.25 },
  { value: "round", label: "Half a ball", depth: 0.5 },
] as const;

export type Tank =
  | {
      shape: "lying";
      /** Inside diameter and length of the straight part, in m. */
      diameter: number;
      length: number;
      /** Depth of one end as a share of the diameter. */
      end: number;
    }
  | { shape: "standing"; diameter: number }
  | { shape: "box"; length: number; width: number };

/** Returns the wetted part of a circle in m², up to a depth. */
const circlePart = (diameter: number, depth: number): number => {
  const r = diameter / 2;
  const h = Math.min(Math.max(depth, 0), diameter);
  return (
    r ** 2 * Math.acos(1 - h / r) - (r - h) * Math.sqrt(h * (diameter - h))
  );
};

/** Returns the litres in a tank for a dip in m. */
export const litresAt = (tank: Tank, dip: number): number => {
  const h = Math.max(dip, 0);
  if (tank.shape === "box") return tank.length * tank.width * h * 1000;
  if (tank.shape === "standing")
    return (Math.PI / 4) * tank.diameter ** 2 * h * 1000;
  const d = tank.diameter;
  const deep = Math.min(h, d);
  // Both ends together are an ellipsoid, a ball squeezed along the tank.
  const ends = tank.end * 2 * ((Math.PI * deep ** 2 * (1.5 * d - deep)) / 3);
  return (circlePart(d, deep) * tank.length + ends) * 1000;
};

/** Finds the dip in m that a volume in litres gives, for a tank of some height. */
export const dipFor = (tank: Tank, height: number, litres: number): number => {
  let [low, high] = [0, height];
  for (let round = 0; round < 60; round += 1) {
    const middle = (low + high) / 2;
    if (litresAt(tank, middle) < litres) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
};
