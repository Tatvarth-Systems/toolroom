import { boreArea, steelWeight } from "../_kit/pipes";

export type Layers = {
  /** Outside diameter and wall of the steel in mm. */
  diameter: number;
  wall: number;
  /** Plastic coating in mm and kg/m³. */
  coating: number;
  coatingDensity: number;
  /** Concrete coating in mm and kg/m³. */
  concrete: number;
  concreteDensity: number;
};

/** Returns the weight in kg/m of a layer around a diameter in mm. */
const layerWeight = (
  inside: number,
  thickness: number,
  density: number,
): number => (Math.PI * (inside + thickness) * thickness * density) / 1e6;

/** Weighs 1 m of pipe, layer by layer. */
export const weighPipe = ({
  diameter,
  wall,
  coating,
  coatingDensity,
  concrete,
  concreteDensity,
}: Layers) => {
  const steel = steelWeight(diameter, wall);
  const plastic = layerWeight(diameter, coating, coatingDensity);
  const around = diameter + 2 * coating;
  const stone = layerWeight(around, concrete, concreteDensity);
  return {
    steel,
    plastic,
    stone,
    total: steel + plastic + stone,
    /** Outside of everything, in mm. */
    outside: around + 2 * concrete,
    /** Space inside, m³ per m. */
    bore: boreArea(diameter, wall),
  };
};

/** Compares the weight of a pipe with the water it pushes aside, both in kg/m. */
export const buoyancy = (
  layers: Layers,
  /** kg/m³ */
  water: number,
  /** Density inside the pipe in kg/m³, 0 when it is empty. */
  content: number,
  /** Weight ÷ lift that is asked for. */
  target: number,
) => {
  /** Weighs the pipe with a certain concrete, and the water it moves. */
  const compare = (concrete: number) => {
    const { total, outside, bore } = weighPipe({ ...layers, concrete });
    const weight = total + bore * content;
    const lift = (Math.PI / 4) * (outside / 1000) ** 2 * water;
    return { weight, lift, ratio: weight / lift };
  };
  const now = compare(layers.concrete);
  let needed: number | undefined;
  if (compare(0).ratio >= target) needed = 0;
  // Concrete can never reach a ratio above its own.
  else if (target < layers.concreteDensity / water) {
    let [low, high] = [0, 2000];
    if (compare(high).ratio >= target) {
      for (let step = 0; step < 50; step += 1) {
        const middle = (low + high) / 2;
        if (compare(middle).ratio >= target) high = middle;
        else low = middle;
      }
      needed = high;
    }
  }
  return { ...now, net: now.weight - now.lift, needed };
};

/** Finds how many pipes one truck takes, by weight and by the size of a nested stack. */
export const truckLoad = (
  { outside, pieceTonnes }: { /** mm */ outside: number; pieceTonnes: number },
  {
    payload,
    width,
    height,
  }: {
    /** t */ payload: number;
    /** m */ width: number;
    /** m */ height: number;
  },
) => {
  const size = outside / 1000;
  const byWeight = Math.floor(payload / pieceTonnes + 1e-9);
  const across = Math.floor(width / size + 1e-9);
  // Each upper row sits in the gaps, 0.866 of a diameter higher.
  const rows =
    across && height >= size
      ? Math.floor((height - size) / (size * Math.sqrt(0.75)) + 1e-9) + 1
      : 0;
  // The rows above take turns: one pipe less, then the full number again where there is room.
  const isWide = width >= (across + 0.5) * size;
  let bySpace = 0;
  for (let row = 0; row < rows; row += 1)
    bySpace += row % 2 && !isWide ? across - 1 : across;
  return { byWeight, bySpace, pipes: Math.min(byWeight, bySpace) };
};
