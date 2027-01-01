/** Settings from the best picture quality to the smallest file: dots per inch, then JPEG quality. */
export const STEPS: readonly { dpi: number; quality: number }[] = [
  [300, 0.88],
  [300, 0.8],
  [250, 0.8],
  [220, 0.78],
  [200, 0.75],
  [180, 0.72],
  [170, 0.68],
  [150, 0.7],
  [150, 0.6],
  [135, 0.6],
  [120, 0.6],
  [120, 0.5],
  [110, 0.5],
  [100, 0.5],
  [100, 0.42],
  [90, 0.42],
  [80, 0.4],
  [72, 0.4],
  [72, 0.3],
  [60, 0.3],
  [50, 0.25],
].map(([dpi, quality]) => ({ dpi, quality }));

/** Finds the best step whose size is within the limit by halving the choices, or the last one when none is. */
export const bestStep = async (
  sizeAt: (step: number) => Promise<number>,
  limit: number,
  count = STEPS.length,
): Promise<number> => {
  let low = 0;
  let high = count - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((await sizeAt(middle)) <= limit) high = middle;
    else low = middle + 1;
  }
  return low;
};

/** Reads a limit that people type, in KB or MB. A thousand bytes count as one KB, the stricter of the two ways. */
export const readLimit = (
  text: string,
  unit: "KB" | "MB",
): number | undefined => {
  const value = Number(text.trim().replace(",", "."));
  return value > 0 && Number.isFinite(value)
    ? Math.floor(value * (unit === "KB" ? 1000 : 1_000_000))
    : undefined;
};

/** Writes a file size with a thousand bytes to one KB, the way limits are counted here. */
export const limitText = (bytes: number): string => {
  const [value, unit] =
    bytes >= 1_000_000 ? [bytes / 1_000_000, "MB"] : [bytes / 1000, "KB"];
  // Rounded up, so that a file just above the limit never looks as if it fits.
  return `${Math.ceil(value * (unit === "MB" ? 100 : 10)) / (unit === "MB" ? 100 : 10)} ${unit}`;
};
