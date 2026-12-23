/** Chooses every so many frames, beginning with the first. */
export const everyNth = (count: number, step: number): number[] =>
  Array.from({ length: Math.ceil(count / step) }, (_, index) => index * step);

/** Suggests how many frames lie beside each other on a sheet, so that it comes out close to a square. */
export const suggestColumns = (
  count: number,
  { width, height }: { width: number; height: number },
): number =>
  Math.min(count, Math.max(1, Math.round(Math.sqrt((count * height) / width))));

/** Names a frame, so that sorting by name keeps the order. */
export const nameFrame = (stem: string, index: number, count: number): string =>
  `${stem}-${String(index + 1).padStart(String(count).length, "0")}`;
