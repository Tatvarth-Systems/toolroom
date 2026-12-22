export {
  byteSize,
  formatBytes,
  parseJson,
  type JsonError,
} from "@/tools/developer/json-formatter/logic";

export type JsonIndent = "2" | "4" | "tab" | "none";

/** Writes a value as JSON with the chosen indentation; "none" gives the most compact form. */
export const stringifyJson = (value: unknown, indent: JsonIndent): string =>
  JSON.stringify(
    value,
    null,
    indent === "none" ? undefined : indent === "tab" ? "\t" : Number(indent),
  );

/** Formats a whole number with thousands separators, e.g. 12345 → "12,345". */
export const formatCount = (count: number): string =>
  count.toLocaleString("en-US");

/** Returns a file name with its extension swapped, e.g. ("orders.csv", "json") → "orders.json". */
export const renameExtension = (
  name: string | undefined,
  extension: string,
  fallback = "data",
): string =>
  `${(name ?? fallback).replace(/\.[^.]+$/, "") || fallback}.${extension}`;
