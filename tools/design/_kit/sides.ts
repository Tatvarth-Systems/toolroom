/** Longest side of an exported picture. Many phones can't hold a larger canvas. */
export const MAX_SIDE = 8000;

/** Reads a side in pixels, or gives undefined when it isn't a usable whole number. */
export const readSide = (text: string): number | undefined => {
  const value = Number(text.trim());
  return Number.isInteger(value) && value >= 1 && value <= MAX_SIDE
    ? value
    : undefined;
};
