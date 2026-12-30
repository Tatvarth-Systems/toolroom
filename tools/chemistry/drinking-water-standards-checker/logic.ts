import { formatNumber, parseAmount } from "@/lib/money";

import { toFigures } from "../_kit/amounts";
import { parameterOf, type Parameter, type StandardId } from "./limits";

export type Reading = {
  value: number;
  /** Below what the lab can detect: the figure is that detection limit. */
  isBelow: boolean;
};

export type Finding = "within" | "relaxed" | "outside" | "unknown" | "none";

/** Lists the units that a parameter can be typed in; metals often come in µg/L. */
export const formsOf = ({ unit, forms }: Parameter) =>
  forms ?? [
    { value: "own", label: unit || "no unit", size: 1 },
    ...(unit === "mg/L" ? [{ value: "micro", label: "µg/L", size: 1e-3 }] : []),
  ];

/** Reads a figure from a lab report, also in the form <0.005. */
export const readReading = (
  text: string,
): { reading?: Reading; error?: string } => {
  const typed = text.trim();
  if (!typed) return {};
  const isBelow = /^(?:<|&lt;)/.test(typed);
  const value = parseAmount(typed.replace(/^(?:<|&lt;)\s*/, ""));
  if (value === undefined)
    return {
      error: /^(?:bdl|bql|nd|n\.d\.|not det|absent|nil)/i.test(typed)
        ? "Enter 0 for bacteria, or < and the detection limit"
        : "Enter a number, or one like <0.005",
    };
  if (value < 0) return { error: "Can't be negative" };
  if (isBelow && value === 0)
    return { error: "Enter the detection limit after <" };
  return { reading: { value, isBelow } };
};

/** Turns a reading into the unit of the limits, without the crumbs that binary fractions leave. */
export const toLimitUnit = (reading: Reading, size: number): Reading => ({
  ...reading,
  value: toFigures(reading.value * size, 12),
});

/** Compares a reading with one standard. A figure equal to the limit still passes. */
export const compareReading = (
  parameter: Parameter,
  standard: StandardId,
  { value, isBelow }: Reading,
  /** Magnesium in mg/L, which decides how far India's sulphate limit may be stretched. */
  magnesium?: number,
): Finding => {
  const limit = parameter.limits[standard];
  if (!limit) return "none";
  const { min, max = Infinity } = limit;
  if (isBelow) {
    if (min !== undefined) return value <= min ? "outside" : "unknown";
    return value <= max || (max === 0 && value <= 1) ? "within" : "unknown";
  }
  if (min !== undefined && value < min) return "outside";
  if (value <= toFigures(max, 12)) return "within";
  const isStretched =
    limit.relaxed !== undefined &&
    value <= limit.relaxed &&
    !(parameter.id === "sulfate" && (magnesium ?? 0) > 30);
  return isStretched ? "relaxed" : "outside";
};

/** Writes a limit for a table: 6.5–8.5, 0.01 or 200 (600). */
export const writeLimit = (
  { limits, unit }: Parameter,
  standard: StandardId,
): string => {
  const limit = limits[standard];
  if (!limit) return "–";
  /** Writes one figure without extra digits. */
  const write = (value: number) =>
    formatNumber(toFigures(value, value > 40 && value < 45 ? 3 : 4), 4);
  if (unit === "in 100 mL") return "none in 100 mL";
  if (limit.min !== undefined)
    return `${write(limit.min)}–${write(limit.max ?? 0)}`;
  const { max = 0, relaxed } = limit;
  // Limits converted from nitrogen need no more than three figures.
  const shown = Number.isInteger(max * 1e4) ? max : toFigures(max, 3);
  return `${write(shown)}${relaxed === undefined ? "" : ` (${write(relaxed)})`}`;
};

export type Entry = { id: string; reading: Reading };

const THMS = [
  "chloroform",
  "bromodichloromethane",
  "dibromochloromethane",
  "bromoform",
];

/** Adds the shares of the limits that a group uses; readings below detection count as nothing. */
const shareOf = (
  entries: readonly Entry[],
  ids: readonly string[],
  limitOf: (id: string) => number,
): number | undefined => {
  const found = entries.filter(({ id }) => ids.includes(id));
  return found.length > 1
    ? found.reduce(
        (sum, { id, reading }) =>
          sum + (reading.isBelow ? 0 : reading.value / limitOf(id)),
        0,
      )
    : undefined;
};

/** Checks the rules that join several substances, and says what goes over. */
export const compareGroups = (
  entries: readonly Entry[],
  standard: StandardId,
): string[] => {
  const findings: string[] = [];
  if (standard === "who" || standard === "eu") {
    const share = shareOf(entries, ["nitrate", "nitrite"], (id) =>
      id === "nitrate" ? 50 : 3,
    );
    if (share !== undefined && share > 1 + 1e-9)
      findings.push(
        `Nitrate ÷ 50 plus nitrite ÷ 3 makes ${formatNumber(share, 2)}. Together they may not go over 1.`,
      );
  }
  if (standard === "who") {
    const share = shareOf(
      entries,
      THMS,
      (id) => parameterOf(id).limits.who!.max!,
    );
    if (share !== undefined && share > 1 + 1e-9)
      findings.push(
        `The trihalomethanes use ${formatNumber(share, 2)} times what they may together. Each share of its limit counts, and the sum may not go over 1.`,
      );
  }
  if (standard === "epa" || standard === "eu") {
    const most = parameterOf("thm").limits[standard]!.max!;
    const total = shareOf(entries, THMS, () => 1);
    if (total !== undefined && total > most + 1e-12)
      findings.push(
        `The single trihalomethanes add up to ${formatNumber(total, 4)} mg/L, over the total of ${formatNumber(most, 2)} mg/L.`,
      );
  }
  return findings;
};
