import { MAX_SIDE, type Rect, type Size } from "./size-plan";

/** Part of a picture and where it goes on the new one. */
export type Tile = {
  /** Place of the picture in the list, counted from 0. */
  source: number;
  /** Area in pixels of the picture. */
  from: Rect;
  /** Area on the new picture. */
  to: Rect;
};

/** A picture put together from parts of others. */
export type Layout = {
  size: Size;
  tiles: readonly Tile[];
  /** Color between the tiles, or nothing to leave it see-through. */
  background?: string;
  /** Rounding of the corners of each tile, in pixels of the new picture. */
  round?: number;
};

/** Most pixels of a put-together picture, which phones can still hold in memory. */
export const MOST_PIXELS = 60_000_000;

/** Scales an area by its edges, so that neighbors still touch without a gap. */
const scaleEdges = ({ x, y, width, height }: Rect, scale: number): Rect => {
  const [left, top] = [Math.round(x * scale), Math.round(y * scale)];
  return {
    x: left,
    y: top,
    width: Math.max(1, Math.round((x + width) * scale) - left),
    height: Math.max(1, Math.round((y + height) * scale) - top),
  };
};

/** Makes a layout smaller or larger. */
export const scaleLayout = (layout: Layout, scale: number): Layout => ({
  ...layout,
  size: {
    width: Math.max(1, Math.round(layout.size.width * scale)),
    height: Math.max(1, Math.round(layout.size.height * scale)),
  },
  tiles: layout.tiles.map((tile) => ({
    ...tile,
    to: scaleEdges(tile.to, scale),
  })),
  ...(layout.round && { round: layout.round * scale }),
});

/** Gives how much a size has to shrink to stay below a longest side and a number of pixels. */
export const scaleToFit = (
  { width, height }: Size,
  longest: number,
  pixels: number,
): number =>
  Math.min(
    1,
    longest / Math.max(width, height),
    Math.sqrt(pixels / (width * height)),
  );

/** Gives how much a finished picture has to shrink for files and phones. Two pixels are left for rounding. */
export const fitScale = (size: Size): number =>
  scaleToFit(size, MAX_SIDE - 2, MOST_PIXELS);

/** Finds the largest part of a picture that has the shape of a cell. */
export const coverRect = (
  picture: Size,
  cell: Size,
  /** Which part to show, from 0 to 1 in each direction, and how much closer. */
  { x, y, zoom }: { x: number; y: number; zoom: number },
): Rect => {
  const scale =
    Math.min(picture.width / cell.width, picture.height / cell.height) / zoom;
  const [width, height] = [cell.width * scale, cell.height * scale];
  return {
    x: (picture.width - width) * x,
    y: (picture.height - height) * y,
    width,
    height,
  };
};
