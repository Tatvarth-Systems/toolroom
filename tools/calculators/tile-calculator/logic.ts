export const TILE_SIZES = [
  { value: "300x300", label: "300 × 300 mm (1 × 1 ft)" },
  { value: "300x450", label: "300 × 450 mm (12 × 18 in)" },
  { value: "300x600", label: "300 × 600 mm (1 × 2 ft)" },
  { value: "400x400", label: "400 × 400 mm (16 × 16 in)" },
  { value: "600x600", label: "600 × 600 mm (2 × 2 ft)" },
  { value: "600x1200", label: "600 × 1200 mm (2 × 4 ft)" },
  { value: "800x800", label: "800 × 800 mm (32 × 32 in)" },
  { value: "800x1600", label: "800 × 1600 mm (32 × 64 in)" },
  { value: "custom", label: "Another size" },
] as const;

export type TileInput = {
  /** Area to cover in square metres. */
  area: number;
  /** Tile sides and the gap between tiles, in millimetres. */
  tileLength: number;
  tileWidth: number;
  gap: number;
  wastePercent: number;
  tilesPerBox?: number;
};

export type TileAnswer = {
  /** Area one tile covers with its share of the gap, in square metres. */
  each: number;
  /** Tiles the area holds before waste, not rounded. */
  exact: number;
  tiles: number;
  /** Full boxes to buy, when the box size is known. */
  boxes?: number;
  /** Tiles in those boxes, or the tiles needed when sold singly. */
  bought: number;
  boughtArea: number;
};

/** Counts the tiles and boxes for an area, with an allowance for cuts and breakage. */
export const countTiles = ({
  area,
  tileLength,
  tileWidth,
  gap,
  wastePercent,
  tilesPerBox,
}: TileInput): TileAnswer => {
  const each = ((tileLength + gap) * (tileWidth + gap)) / 1e6;
  const exact = area / each;
  // The nudge keeps an exact fit from gaining a tile to rounding dust.
  const tiles = Math.ceil(exact * (1 + wastePercent / 100) - 1e-9);
  const boxes = tilesPerBox ? Math.ceil(tiles / tilesPerBox) : undefined;
  const bought = boxes && tilesPerBox ? boxes * tilesPerBox : tiles;
  return {
    each,
    exact,
    tiles,
    boxes,
    bought,
    boughtArea: (bought * tileLength * tileWidth) / 1e6,
  };
};
