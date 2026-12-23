/** A picture in memory: four numbers for each dot. */
export type Pixels = {
  data: Uint8ClampedArray;
  width: number;
  height: number;
};

/** Side of the squares in which the brightness of the paper is measured. */
const CELL = 24;

/** Measures how bright the paper is in each part of a photo, since light rarely falls evenly. */
const readPaper = (shades: Float32Array, width: number, height: number) => {
  const columns = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);
  const cells = new Float32Array(columns * rows);
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      const cell = Math.floor(y / CELL) * columns + Math.floor(x / CELL);
      cells[cell] = Math.max(cells[cell], shades[y * width + x]);
    }
  // A cell full of ink takes over from its neighbors.
  const smooth = cells.map((_, index) => {
    const [cx, cy] = [index % columns, Math.floor(index / columns)];
    let most = 0;
    for (let y = Math.max(0, cy - 2); y <= Math.min(rows - 1, cy + 2); y += 1)
      for (
        let x = Math.max(0, cx - 2);
        x <= Math.min(columns - 1, cx + 2);
        x += 1
      )
        most = Math.max(most, cells[y * columns + x]);
    return (most + cells[index]) / 2;
  });
  /** Gives the brightness at a dot, blended between the squares around it. */
  return (x: number, y: number): number => {
    const [fx, fy] = [
      Math.min(columns - 1, Math.max(0, x / CELL - 0.5)),
      Math.min(rows - 1, Math.max(0, y / CELL - 0.5)),
    ];
    const [x0, y0] = [Math.floor(fx), Math.floor(fy)];
    const [x1, y1] = [
      Math.min(columns - 1, x0 + 1),
      Math.min(rows - 1, y0 + 1),
    ];
    const [ax, ay] = [fx - x0, fy - y0];
    const top =
      smooth[y0 * columns + x0] * (1 - ax) + smooth[y0 * columns + x1] * ax;
    const low =
      smooth[y1 * columns + x0] * (1 - ax) + smooth[y1 * columns + x1] * ax;
    return top * (1 - ay) + low * ay;
  };
};

/**
 * Keeps the ink of a photographed signature and makes the paper clear. The strength from 0 to 1 says
 * how faint a stroke may be. Gives undefined when there is nothing darker than the paper.
 */
export const clearPaper = (
  { data, width, height }: Pixels,
  strength: number,
  [red, green, blue]: readonly [number, number, number],
): Pixels | undefined => {
  const shades = new Float32Array(width * height);
  for (let at = 0; at < shades.length; at += 1) {
    const [r, g, b, a] = data.subarray(at * 4, at * 4 + 4);
    // What is clear already counts as white paper.
    shades[at] = ((r * 0.299 + g * 0.587 + b * 0.114) * a) / 255 + (255 - a);
  }
  const paperAt = readPaper(shades, width, height);
  const limit = 0.45 + strength * 0.45;
  const ink = new Uint8ClampedArray(width * height);
  const rows = new Uint32Array(height);
  const columns = new Uint32Array(width);
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      const at = y * width + x;
      const share = shades[at] / Math.max(1, paperAt(x, y));
      ink[at] = ((limit - share) / 0.18) * 255;
      if (ink[at] > 128) {
        rows[y] += 1;
        columns[x] += 1;
      }
    }
  /** Finds the first and last line with more than a speck of ink. */
  const ends = (counts: Uint32Array) => [
    counts.findIndex((count) => count > 1),
    counts.findLastIndex((count) => count > 1),
  ];
  const [top, bottom] = ends(rows);
  const [left, right] = ends(columns);
  if (top < 0 || left < 0) return undefined;
  const pad = 4;
  const [x0, y0] = [Math.max(0, left - pad), Math.max(0, top - pad)];
  const made = {
    width: Math.min(width, right + pad + 1) - x0,
    height: Math.min(height, bottom + pad + 1) - y0,
  };
  const result = new Uint8ClampedArray(made.width * made.height * 4);
  for (let y = 0; y < made.height; y += 1)
    for (let x = 0; x < made.width; x += 1)
      result.set(
        [red, green, blue, ink[(y + y0) * width + x + x0]],
        (y * made.width + x) * 4,
      );
  return { ...made, data: result };
};
