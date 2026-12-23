import { readDecimal } from "../_kit/whole-number";

export type Unit = "KB" | "MB";

const PLAIN: Record<Unit, number> = { KB: 1000, MB: 1_000_000 };
const BINARY: Record<Unit, number> = { KB: 1024, MB: 1024 * 1024 };

export type Limit = {
  most?: number;
  least?: number;
  errors: { most?: string; least?: string };
};

/**
 * Reads the largest and smallest file size. Some sites count 1000 bytes as a kilobyte and others
 * 1024, so the upper limit uses the smaller one and the lower limit the larger one. The file then
 * passes either way.
 */
export const readLimit = (most: string, least: string, unit: Unit): Limit => {
  const high = readDecimal(
    most,
    unit === "KB" ? 2 : 0.01,
    unit === "KB" ? 50_000 : 50,
  );
  const low = readDecimal(least, 0, unit === "KB" ? 50_000 : 50);
  if (high.error || low.error || !high.value)
    return { errors: { most: high.error, least: low.error } };
  const limit = {
    most: Math.floor(high.value * PLAIN[unit]),
    least: low.value ? Math.ceil(low.value * BINARY[unit]) : undefined,
  };
  if (limit.least && limit.least > limit.most * 0.95)
    return {
      errors: { least: "This has to be clearly below the largest size." },
    };
  return { ...limit, errors: {} };
};
