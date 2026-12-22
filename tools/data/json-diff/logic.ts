import { isJsonObject, toJsonPath, type Segment } from "../_table/json-path";

/** A step in a diff path: a key, an index, or an array item found by a key field's value. */
export type DiffStep =
  Segment | { field: string; value: string | number | boolean };

export type ChangeKind = "added" | "removed" | "changed";

export type Change = {
  kind: ChangeKind;
  path: DiffStep[];
  before?: unknown;
  after?: unknown;
};

export type ArrayMode = "position" | "key" | "unordered";

export type DiffOptions = {
  arrays: ArrayMode;
  /** Field that identifies array items when arrays is "key". */
  key: string;
};

const KEY_CANDIDATES = [
  "id",
  "_id",
  "uuid",
  "key",
  "sku",
  "code",
  "slug",
  "email",
  "name",
];

/** Writes a value with object keys sorted, so equal values give equal strings whatever their key order. */
export const canonical = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (isJsonObject(value)) {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
};

/** True when two JSON values are equal, ignoring object key order. */
export const jsonEqual = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b))
    return (
      a.length === b.length &&
      a.every((item, index) => jsonEqual(item, b[index]))
    );
  if (isJsonObject(a) && isJsonObject(b)) {
    const keys = Object.keys(a);
    return (
      keys.length === Object.keys(b).length &&
      keys.every((key) => Object.hasOwn(b, key) && jsonEqual(a[key], b[key]))
    );
  }
  return false;
};

/** Writes a diff path as JSONPath; key-matched items become filters such as [?(@.id=='ord_1')]. */
export const diffPath = (path: readonly DiffStep[]): string =>
  path.reduce<string>((text, step) => {
    if (typeof step !== "object") return text + toJsonPath([step]).slice(1);
    const value =
      typeof step.value === "string"
        ? `'${step.value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`
        : String(step.value);
    const field = /^[A-Za-z_$][\w$]*$/.test(step.field)
      ? `.${step.field}`
      : `['${step.field}']`;
    return `${text}[?(@${field}==${value})]`;
  }, "$");

/** Maps each item's key value to the item, or null when some item lacks a unique, simple key. */
const indexByKey = (
  items: unknown[],
  field: string,
): Map<string, unknown> | null => {
  const map = new Map<string, unknown>();
  for (const item of items) {
    if (!isJsonObject(item)) return null;
    const value = item[field];
    if (!["string", "number", "boolean"].includes(typeof value)) return null;
    const id = JSON.stringify(value);
    if (map.has(id)) return null;
    map.set(id, item);
  }
  return map;
};

/** Lists every difference between two JSON values; object key order never counts as a change. */
export const diffJson = (
  before: unknown,
  after: unknown,
  options: DiffOptions,
): Change[] => {
  const changes: Change[] = [];

  /** Compares two values at a path, recursing into objects and arrays of the same kind. */
  const walk = (a: unknown, b: unknown, path: DiffStep[]) => {
    if (jsonEqual(a, b)) return;
    if (isJsonObject(a) && isJsonObject(b)) {
      for (const key of Object.keys(a)) {
        if (!Object.hasOwn(b, key))
          changes.push({
            kind: "removed",
            path: [...path, key],
            before: a[key],
          });
        else walk(a[key], b[key], [...path, key]);
      }
      for (const key of Object.keys(b)) {
        if (!Object.hasOwn(a, key))
          changes.push({ kind: "added", path: [...path, key], after: b[key] });
      }
      return;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      walkArray(a, b, path);
      return;
    }
    changes.push({ kind: "changed", path, before: a, after: b });
  };

  /** Compares two arrays by position, by key field or regardless of order. */
  const walkArray = (a: unknown[], b: unknown[], path: DiffStep[]) => {
    const key = options.key.trim();
    const byKeyA = options.arrays === "key" && key ? indexByKey(a, key) : null;
    const byKeyB = byKeyA && indexByKey(b, key);
    if (byKeyA && byKeyB) {
      for (const [id, item] of byKeyA) {
        const step = {
          field: key,
          value: JSON.parse(id) as string | number | boolean,
        };
        if (!byKeyB.has(id))
          changes.push({
            kind: "removed",
            path: [...path, step],
            before: item,
          });
        else walk(item, byKeyB.get(id), [...path, step]);
      }
      for (const [id, item] of byKeyB) {
        if (!byKeyA.has(id)) {
          changes.push({
            kind: "added",
            path: [...path, { field: key, value: JSON.parse(id) }],
            after: item,
          });
        }
      }
      return;
    }
    if (options.arrays === "unordered") {
      const unmatched = new Map<string, number[]>();
      a.forEach((item, index) => {
        const id = canonical(item);
        unmatched.set(id, [...(unmatched.get(id) ?? []), index]);
      });
      const added: number[] = [];
      b.forEach((item, index) => {
        const indexes = unmatched.get(canonical(item));
        if (indexes?.length) indexes.shift();
        else added.push(index);
      });
      const removed = [...unmatched.values()].flat().sort((x, y) => x - y);
      for (const index of removed)
        changes.push({
          kind: "removed",
          path: [...path, index],
          before: a[index],
        });
      for (const index of added)
        changes.push({
          kind: "added",
          path: [...path, index],
          after: b[index],
        });
      return;
    }
    const shared = Math.min(a.length, b.length);
    for (let index = 0; index < shared; index += 1)
      walk(a[index], b[index], [...path, index]);
    for (let index = shared; index < a.length; index += 1)
      changes.push({
        kind: "removed",
        path: [...path, index],
        before: a[index],
      });
    for (let index = shared; index < b.length; index += 1)
      changes.push({ kind: "added", path: [...path, index], after: b[index] });
  };

  walk(before, after, []);
  return changes;
};

/** Suggests a field that identifies items in the first lists of objects found in either document. */
export const suggestKey = (...documents: unknown[]): string | null => {
  const lists: unknown[][] = [];
  /** Collects arrays of objects, breadth first, up to a few. */
  const collect = (value: unknown) => {
    const queue = [value];
    while (queue.length && lists.length < 10) {
      const current = queue.shift();
      if (Array.isArray(current)) {
        if (current.length > 1 && current.every(isJsonObject))
          lists.push(current);
        queue.push(...current);
      } else if (isJsonObject(current)) {
        queue.push(...Object.values(current));
      }
    }
  };
  documents.forEach(collect);
  for (const list of lists) {
    const found = KEY_CANDIDATES.find((field) => indexByKey(list, field));
    if (found) return found;
  }
  return null;
};

/** Counts changes by kind. */
export const countChanges = (
  changes: readonly Change[],
): Record<ChangeKind, number> => {
  const counts = { added: 0, removed: 0, changed: 0 };
  for (const change of changes) counts[change.kind] += 1;
  return counts;
};

/** Writes the changes as a JSON report with readable paths. */
export const changeReport = (changes: readonly Change[]): string =>
  JSON.stringify(
    changes.map((change) => ({
      change: change.kind,
      path: diffPath(change.path),
      ...(change.kind !== "added" && { before: change.before }),
      ...(change.kind !== "removed" && { after: change.after }),
    })),
    null,
    2,
  );
