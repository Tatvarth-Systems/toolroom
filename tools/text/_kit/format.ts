import { formatNumber as format } from "@/lib/money";

/** Formats a whole number, grouped as is usual for the visitor, e.g. 125000 → "1,25,000" in India. */
export const formatNumber = (value: number): string => format(value, 0);

/** Formats a number with at most one decimal place, e.g. 12.345 → "12.3". */
export const formatDecimal = (value: number): string => format(value, 1);

/** Picks the singular or plural form of a noun for a count, e.g. (1, "line") → "1 line". */
export const plural = (
  count: number,
  singular: string,
  many = `${singular}s`,
) => `${formatNumber(count)} ${count === 1 ? singular : many}`;
