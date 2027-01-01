import { writeExact } from "../_table/exact-json";
import {
  isJsonObject,
  jsonKind,
  pathKey,
  type Segment,
} from "../_table/json-path";

export type JsonStats = {
  /** Strings, numbers, booleans and nulls. */
  values: number;
  objects: number;
  arrays: number;
  /** Deepest nesting level; a bare value is 0. */
  depth: number;
  /** Distinct key names across all objects. */
  keys: number;
};

export type SearchResult = {
  /** Paths of matching nodes, in document order, up to the limit. */
  matches: Segment[][];
  total: number;
  /** Keys of every container that must be open to show the matches. */
  open: Set<string>;
};

const MATCH_LIMIT = 500;

/** Lists the children of a container as [segment, value] pairs. */
export const childrenOf = (value: unknown): [Segment, unknown][] => {
  if (Array.isArray(value)) return value.map((item, index) => [index, item]);
  if (isJsonObject(value)) return Object.entries(value);
  return [];
};

/** Counts values, containers, depth and distinct keys in a parsed JSON value. */
export const jsonStats = (root: unknown): JsonStats => {
  const stats: JsonStats = {
    values: 0,
    objects: 0,
    arrays: 0,
    depth: 0,
    keys: 0,
  };
  const keys = new Set<string>();
  const stack: [unknown, number][] = [[root, 0]];
  while (stack.length) {
    const [value, depth] = stack.pop()!;
    stats.depth = Math.max(stats.depth, depth);
    const kind = jsonKind(value);
    if (kind === "object") {
      stats.objects += 1;
      for (const key of Object.keys(value as object)) keys.add(key);
    } else if (kind === "array") {
      stats.arrays += 1;
    } else {
      stats.values += 1;
      continue;
    }
    for (const [, child] of childrenOf(value)) stack.push([child, depth + 1]);
  }
  stats.keys = keys.size;
  return stats;
};

/** Keys of containers shallower than the given depth, shallowest first, up to a count, for "expand to level N". */
export const containersToDepth = (
  root: unknown,
  maxDepth: number,
  maxCount = Infinity,
): Set<string> => {
  const open = new Set<string>();
  let level: [unknown, Segment[]][] = [[root, []]];
  while (level.length && open.size < maxCount) {
    const next: [unknown, Segment[]][] = [];
    for (const [value, segments] of level) {
      if (segments.length >= maxDepth || open.size >= maxCount) break;
      const children = childrenOf(value);
      if (!children.length) continue;
      open.add(pathKey(segments));
      for (const [segment, child] of children)
        next.push([child, [...segments, segment]]);
    }
    level = next;
  }
  return open;
};

/** Finds keys and values containing the query, and the containers to open to show them. */
export const searchJson = (
  root: unknown,
  query: string,
  caseSensitive = false,
): SearchResult => {
  const result: SearchResult = { matches: [], total: 0, open: new Set() };
  const needle = caseSensitive ? query : query.toLowerCase();
  if (!needle) return result;
  /** True when the text contains the query. */
  const hit = (text: string) =>
    (caseSensitive ? text : text.toLowerCase()).includes(needle);

  /** Walks the value depth first so matches come out in document order. */
  const walk = (value: unknown, segments: Segment[]) => {
    const last = segments[segments.length - 1];
    const kind = jsonKind(value);
    const valueHit =
      kind !== "object" && kind !== "array" && hit(String(value));
    if ((typeof last === "string" && hit(last)) || valueHit) {
      result.total += 1;
      if (result.matches.length < MATCH_LIMIT) {
        result.matches.push(segments);
        for (let length = 0; length < segments.length; length += 1) {
          result.open.add(pathKey(segments.slice(0, length)));
        }
      }
    }
    for (const [segment, child] of childrenOf(value))
      walk(child, [...segments, segment]);
  };
  walk(root, []);
  return result;
};

/** Reads the value at a path, or undefined when the path doesn't exist. */
export const valueAt = (
  root: unknown,
  segments: readonly Segment[],
): unknown => {
  let value = root;
  for (const segment of segments) {
    if (Array.isArray(value) && typeof segment === "number")
      value = value[segment];
    else if (
      isJsonObject(value) &&
      typeof segment === "string" &&
      Object.hasOwn(value, segment)
    )
      value = value[segment];
    else return undefined;
  }
  return value;
};

/** Turns an array of objects into table columns and rows; nested values are shown as JSON. Null otherwise. */
export const asTable = (
  value: unknown,
): { headers: string[]; rows: string[][] } | null => {
  if (!Array.isArray(value) || !value.length || !value.every(isJsonObject))
    return null;
  const headers: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    for (const key of Object.keys(item)) {
      if (!seen.has(key)) {
        seen.add(key);
        headers.push(key);
      }
    }
  }
  const rows = value.map((item) =>
    headers.map((key) => {
      const cell = Object.hasOwn(item, key) ? item[key] : undefined;
      if (cell === undefined || cell === null) return "";
      return typeof cell === "object" ? writeExact(cell) : String(cell);
    }),
  );
  return { headers, rows };
};

/** A one-line summary of a value for collapsed nodes, e.g. {3 keys} or [12 items]. */
export const summarize = (value: unknown, maxLength = 80): string => {
  const kind = jsonKind(value);
  if (kind === "array") {
    const count = (value as unknown[]).length;
    return `[${count} ${count === 1 ? "item" : "items"}]`;
  }
  if (kind === "object") {
    const count = Object.keys(value as object).length;
    return `{${count} ${count === 1 ? "key" : "keys"}}`;
  }
  const text = writeExact(value);
  return text.length > maxLength ? `${text.slice(0, maxLength - 2)}…"` : text;
};
