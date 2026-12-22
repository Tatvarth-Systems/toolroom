import { clamp, fromOklch, parseColor, toHex, toOklch } from "@/lib/color";

/** A soft spot of color: its place in percent and how far it reaches. */
export type Spot = { x: number; y: number; color: string; reach: number };
export type Mesh = { background: string; spots: readonly Spot[] };

export const MIN_SPOTS = 2;
export const MAX_SPOTS = 8;

/** Writes a HEX color with no opacity, so that a spot fades without passing through grey. */
export const fadeOut = (hex: string): string => `${hex}00`;

/** Writes the mesh as CSS. The first spot lies on top. */
export const meshCss = ({ background, spots }: Mesh): string =>
  `background-color: ${background};
background-image:
${spots
  .map(
    ({ x, y, color, reach }) =>
      `  radial-gradient(at ${x}% ${y}%, ${color} 0%, ${fadeOut(color)} ${reach}%)`,
  )
  .join(",\n")};`;

/** Moves a spot, keeping it on the picture. */
export const moveSpot = (spot: Spot, x: number, y: number): Spot => ({
  ...spot,
  x: Math.round(clamp(x, 0, 100)),
  y: Math.round(clamp(y, 0, 100)),
});

/** Spreads spots over the picture with new places and neighbouring hues. */
export const shuffleMesh = (count: number, random: () => number): Mesh => {
  const hue = random() * 360;
  const spread = 60 + random() * 80;
  /** Makes a soft, light color a little way around the wheel. */
  const color = (share: number) =>
    toHex(
      fromOklch({
        l: 0.68 + random() * 0.2,
        c: 0.09 + random() * 0.09,
        h: hue + share * spread,
      }),
    );
  const columns = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / columns);
  return {
    background: color(0.5),
    spots: Array.from({ length: count }, (_, index) => ({
      // One spot per cell of a loose grid, so they never all end up in one corner.
      x: Math.round((((index % columns) + random()) / columns) * 100),
      y: Math.round(((Math.floor(index / columns) + random()) / rows) * 100),
      color: color(count > 1 ? index / (count - 1) : 0),
      reach: Math.round(45 + random() * 20),
    })),
  };
};

/** Makes the colors darker or lighter together, for a version with light text on top. */
export const shiftLightness = (mesh: Mesh, by: number): Mesh => {
  /** Moves one color and keeps it away from pure black and white. */
  const shift = (hex: string) => {
    const { l, c, h } = toOklch(parseColor(hex)!);
    return toHex(fromOklch({ l: clamp(l + by, 0.15, 0.97), c, h }));
  };
  return {
    background: shift(mesh.background),
    spots: mesh.spots.map((spot) => ({ ...spot, color: shift(spot.color) })),
  };
};
