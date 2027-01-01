import { ExactNumber } from "./exact-json";

/** One step into a JSON value: an object key or an array index. */
export type Segment = string | number;

export type JsonKind =
  "object" | "array" | "string" | "number" | "boolean" | "null";

const IDENTIFIER = /^[A-Za-z_]\w*$/;

/** Names the kind of a parsed JSON value. */
export const jsonKind = (value: unknown): JsonKind => {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (value instanceof ExactNumber) return "number";
  if (typeof value === "object") return "object";
  return typeof value as "string" | "number" | "boolean";
};

/** True for a plain JSON object (not an array or null). */
export const isJsonObject = (
  value: unknown,
): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  !(value instanceof ExactNumber);

/** Writes text as a JSONPath string in single quotes. */
export const quotePath = (text: string): string =>
  `'${text
    .replace(/[\\']/g, "\\$&")
    .replace(
      /[\u0000-\u001f]/g,
      (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`,
    )}'`;

/** Writes segments as a JSONPath, e.g. $.orders[0].customer or $['first name']. */
export const toJsonPath = (segments: readonly Segment[]): string =>
  "$" +
  segments
    .map((segment) =>
      typeof segment === "number"
        ? `[${segment}]`
        : IDENTIFIER.test(segment)
          ? `.${segment}`
          : `[${quotePath(segment)}]`,
    )
    .join("");

/** Writes segments as a JSON Pointer (RFC 6901), e.g. /orders/0/customer. */
export const toJsonPointer = (segments: readonly Segment[]): string =>
  segments
    .map(
      (segment) =>
        `/${String(segment).replace(/~/g, "~0").replace(/\//g, "~1")}`,
    )
    .join("");

/** A stable string key for a path, for use in sets and maps. */
export const pathKey = (segments: readonly Segment[]): string =>
  JSON.stringify(segments);
