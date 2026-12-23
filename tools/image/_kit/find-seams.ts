import { makeCanvas } from "./canvas";
import type { Source } from "./compose";
import { decodePicture } from "./open";
import { findSeam, type Rows, type Seam } from "./seam";

const COLUMNS = 48;

/** Boils a screenshot down to a few gray values for each row. */
const readRows = (bitmap: ImageBitmap): Rows => {
  const { width, height } = bitmap;
  const { context } = makeCanvas({ width, height });
  context.drawImage(bitmap, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  const columns = Math.min(COLUMNS, width);
  const rows = new Uint8Array(columns * height);
  for (let y = 0; y < height; y += 1)
    for (let column = 0; column < columns; column += 1) {
      const [start, end] = [column, column + 1].map((at) =>
        Math.floor((at * width) / columns),
      );
      let sum = 0;
      for (let x = start; x < end; x += 1) {
        const at = (y * width + x) * 4;
        sum += data[at] * 0.3 + data[at + 1] * 0.59 + data[at + 2] * 0.11;
      }
      rows[y * columns + column] = sum / (end - start);
    }
  return { data: rows, columns, count: height };
};

/** Finds what each screenshot repeats from the one before it. A gap in the list means that nothing was found. */
export const findSeams = async ({
  sources,
}: {
  sources: readonly Source[];
}): Promise<(Seam | null)[]> => {
  const seams: (Seam | null)[] = [];
  let last: { rows: Rows; width: number } | undefined;
  for (const { file, page } of sources) {
    const { bitmap } = await decodePicture(file, page);
    const next = { rows: readRows(bitmap), width: bitmap.width };
    bitmap.close();
    if (last)
      seams.push(
        (last.width === next.width && findSeam(last.rows, next.rows)) || null,
      );
    last = next;
  }
  return seams;
};
