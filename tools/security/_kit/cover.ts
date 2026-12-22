export type Rect = { x: number; y: number; width: number; height: number };

export type CoverStyle = "black" | "white" | "pixels" | "blur";

export type Cover = Rect & {
  id: number;
  style: CoverStyle;
  round: boolean;
  /** Written over a black or white cover, to show what was there. */
  text?: string;
};

/** Averages pixels into a coarse grid, so that nothing finer than one cell is left. */
export const averageCells = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
  columns: number,
  rows: number,
): Uint8ClampedArray<ArrayBuffer> => {
  const sums = new Float64Array(columns * rows * 5);
  for (let y = 0; y < height; y++) {
    const row = Math.floor((y * rows) / height);
    for (let x = 0; x < width; x++) {
      const cell = (row * columns + Math.floor((x * columns) / width)) * 5;
      const at = (y * width + x) * 4;
      const alpha = data[at + 3];
      // Clear pixels have no colour of their own.
      sums[cell] += data[at] * alpha;
      sums[cell + 1] += data[at + 1] * alpha;
      sums[cell + 2] += data[at + 2] * alpha;
      sums[cell + 3] += alpha;
      sums[cell + 4] += 1;
    }
  }
  const cells = new Uint8ClampedArray(columns * rows * 4);
  for (let i = 0; i < columns * rows; i++) {
    const alpha = sums[i * 5 + 3];
    for (let channel = 0; channel < 3; channel++)
      cells[i * 4 + channel] = alpha ? sums[i * 5 + channel] / alpha : 0;
    cells[i * 4 + 3] = alpha / Math.max(1, sums[i * 5 + 4]);
  }
  return cells;
};

/** Chooses a grid coarse enough that faces and text can't be made out: few cells, never tiny ones. */
export const gridFor = (
  { width, height }: Pick<Rect, "width" | "height">,
  style: "pixels" | "blur",
): { columns: number; rows: number } => {
  const short = Math.min(width, height);
  const long = Math.max(width, height);
  const cell = Math.max(short / (style === "blur" ? 4 : 5), long / 16, 1);
  return {
    columns: Math.max(1, Math.round(width / cell)),
    rows: Math.max(1, Math.round(height / cell)),
  };
};

/** Scales a rectangle and widens it to whole pixels inside the picture, so no edge is half covered. */
export const toPixels = (
  rect: Rect,
  scale: number,
  width: number,
  height: number,
): Rect => {
  const x = Math.max(0, Math.floor(rect.x * scale));
  const y = Math.max(0, Math.floor(rect.y * scale));
  return {
    x,
    y,
    width: Math.min(width, Math.ceil((rect.x + rect.width) * scale)) - x,
    height: Math.min(height, Math.ceil((rect.y + rect.height) * scale)) - y,
  };
};

/** Paints covers over the pixels of a canvas. What was there before is gone from it. */
export const paintCovers = (
  context: CanvasRenderingContext2D,
  covers: readonly Cover[],
  scale: number,
): void => {
  const { width, height } = context.canvas;
  for (const cover of covers) {
    const box = toPixels(cover, scale, width, height);
    if (box.width < 1 || box.height < 1) continue;
    context.save();
    context.beginPath();
    if (cover.round)
      context.ellipse(
        box.x + box.width / 2,
        box.y + box.height / 2,
        box.width / 2,
        box.height / 2,
        0,
        0,
        2 * Math.PI,
      );
    else context.rect(box.x, box.y, box.width, box.height);
    context.clip();
    if (cover.style === "black" || cover.style === "white") {
      context.fillStyle = cover.style;
      context.fillRect(box.x, box.y, box.width, box.height);
      if (cover.text) {
        const size = Math.min(
          box.height * 0.7,
          (box.width * 1.4) / cover.text.length,
        );
        context.fillStyle = cover.style === "black" ? "white" : "black";
        context.font = `600 ${size}px sans-serif`;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(
          cover.text,
          box.x + box.width / 2,
          box.y + box.height / 2,
          box.width * 0.94,
        );
      }
    } else {
      const { columns, rows } = gridFor(box, cover.style);
      const pixels = context.getImageData(box.x, box.y, box.width, box.height);
      const small = document.createElement("canvas");
      small.width = columns;
      small.height = rows;
      small
        .getContext("2d")
        ?.putImageData(
          new ImageData(
            averageCells(pixels.data, box.width, box.height, columns, rows),
            columns,
            rows,
          ),
          0,
          0,
        );
      context.imageSmoothingEnabled = cover.style === "blur";
      context.imageSmoothingQuality = "high";
      context.clearRect(box.x, box.y, box.width, box.height);
      context.drawImage(small, box.x, box.y, box.width, box.height);
    }
    context.restore();
  }
};
