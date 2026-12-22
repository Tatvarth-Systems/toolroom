const countFormat = new Intl.NumberFormat("en-IN");
const decimalFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 1,
});

/** Formats a whole number with Indian digit grouping, e.g. 125000 → "1,25,000". */
export const formatNumber = (value: number): string =>
  countFormat.format(value);

/** Formats a number with at most one decimal place, e.g. 12.345 → "12.3". */
export const formatDecimal = (value: number): string =>
  decimalFormat.format(value);

/** Picks the singular or plural form of a noun for a count, e.g. (1, "line") → "1 line". */
export const plural = (
  count: number,
  singular: string,
  many = `${singular}s`,
) => `${formatNumber(count)} ${count === 1 ? singular : many}`;
