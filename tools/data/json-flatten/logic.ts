import { isJsonObject } from "../_table/json-path";

export type ArrayStyle = "separator" | "brackets";

export type FlattenOptions = {
  separator: string;
  /** a.0.b (separator) or a[0].b (brackets). */
  arrays: ArrayStyle;
  /** Keep empty objects and lists as {} and [] so unflattening gives them back. */
  keepEmpty: boolean;
  /** With a top-level list, flatten each item on its own instead of the whole list. */
  eachItem: boolean;
};

export type UnflattenOptions = {
  separator: string;
  /** Turn numeric parts such as a.0 or a[0] into list positions. */
  numbersMakeLists: boolean;
  /** With a top-level list, unflatten each item on its own. */
  eachItem: boolean;
};

export type FlattenResult =
  { value: unknown; keys: number; warnings: string[] } | { error: string };

type Step = string | number;

/** Sets a key as an own property, so names like __proto__ stay plain data. */
const setOwn = (
  target: Record<string, unknown> | unknown[],
  key: Step,
  value: unknown,
) => {
  Object.defineProperty(target, key, {
    value,
    enumerable: true,
    writable: true,
    configurable: true,
  });
};

/** Flattens one object or list into a single level of keys. */
const flattenOne = (
  root: unknown,
  options: FlattenOptions,
  warnings: Set<string>,
): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  /** Adds a key, noting when two paths end up with the same name. */
  const put = (key: string, value: unknown) => {
    if (Object.hasOwn(out, key))
      warnings.add(
        `Two values both flatten to “${key}”; only the last is kept.`,
      );
    setOwn(out, key, value);
  };
  /** Joins a parent key and a child step. */
  const join = (prefix: string, step: Step) => {
    if (typeof step === "number" && options.arrays === "brackets")
      return `${prefix}[${step}]`;
    return prefix === ""
      ? String(step)
      : `${prefix}${options.separator}${step}`;
  };
  /** Walks the value, writing a key for every leaf. */
  const walk = (value: unknown, prefix: string) => {
    const entries: [Step, unknown][] = Array.isArray(value)
      ? value.map((item, index) => [index, item])
      : isJsonObject(value)
        ? Object.entries(value)
        : [];
    if (!Array.isArray(value) && !isJsonObject(value)) {
      put(prefix, value);
      return;
    }
    if (!entries.length) {
      if (options.keepEmpty && prefix !== "")
        put(prefix, Array.isArray(value) ? [] : {});
      return;
    }
    for (const [step, child] of entries) {
      if (
        typeof step === "string" &&
        options.separator &&
        step.includes(options.separator)
      ) {
        warnings.add(
          `Some keys already contain “${options.separator}”, so unflattening won't give back the same structure.`,
        );
      }
      if (
        typeof step === "string" &&
        (step === "" || /^(?:0|[1-9]\d{0,5})$|\[\d+\]$/.test(step))
      ) {
        warnings.add(
          step === ""
            ? "An object has an empty key, which unflattening can't give back."
            : `Some keys look like list positions, such as “${step}”. Untick Numbers make lists when you unflatten, or they come back as a list.`,
        );
      }
      walk(child, join(prefix, step));
    }
  };
  walk(root, "");
  return out;
};

/** Flattens nested JSON into one level of keys such as customer.address.city. */
export const flattenJson = (
  value: unknown,
  options: FlattenOptions,
): FlattenResult => {
  if (!Array.isArray(value) && !isJsonObject(value))
    return { error: "Flattening needs an object or a list." };
  const warnings = new Set<string>();
  if (options.eachItem && Array.isArray(value)) {
    const items = value.map((item) =>
      Array.isArray(item) || isJsonObject(item)
        ? flattenOne(item, options, warnings)
        : item,
    );
    const keys = new Set(
      items.flatMap((item) => (isJsonObject(item) ? Object.keys(item) : [])),
    );
    return { value: items, keys: keys.size, warnings: [...warnings] };
  }
  const flat = flattenOne(value, options, warnings);
  return {
    value: flat,
    keys: Object.keys(flat).length,
    warnings: [...warnings],
  };
};

/** Splits a flat key into steps, reading both a.0.b and a[0].b. */
export const parseKey = (
  key: string,
  separator: string,
  numbersMakeLists: boolean,
): Step[] => {
  // Positions are capped at six digits so a stray key like a.99999999 can't build a huge list.
  const parts = separator ? key.split(separator) : [key];
  const steps: Step[] = [];
  for (const part of parts) {
    const bracket = /^(.*?)((?:\[(?:0|[1-9]\d{0,5})\])+)$/.exec(part);
    if (bracket && numbersMakeLists) {
      if (bracket[1] !== "") steps.push(bracket[1]);
      for (const [, index] of bracket[2].matchAll(/\[(\d+)\]/g))
        steps.push(Number(index));
    } else if (numbersMakeLists && /^(0|[1-9]\d{0,5})$/.test(part)) {
      steps.push(Number(part));
    } else {
      steps.push(part);
    }
  }
  return steps;
};

/** Rebuilds one nested value from flat keys, or explains the first key that clashes. */
const unflattenOne = (
  flat: Record<string, unknown>,
  options: UnflattenOptions,
): { value: unknown } | { error: string } => {
  let root: Record<string, unknown> | unknown[] | undefined;
  /** Creates the right kind of container for a step. */
  const containerFor = (step: Step) => (typeof step === "number" ? [] : {});

  for (const [key, leaf] of Object.entries(flat)) {
    const steps = parseKey(key, options.separator, options.numbersMakeLists);
    root ??= containerFor(steps[0]);
    let node: Record<string, unknown> | unknown[] = root;
    for (let index = 0; index < steps.length; index += 1) {
      const step = steps[index];
      if (Array.isArray(node) !== (typeof step === "number")) {
        return {
          error: `“${key}” mixes list positions and names at the same level as another key.`,
        };
      }
      const last = index === steps.length - 1;
      const current = (node as Record<string, unknown>)[step as string];
      const exists = Object.hasOwn(node, step);
      if (last) {
        const emptyContainer =
          (Array.isArray(leaf) || isJsonObject(leaf)) &&
          Object.keys(leaf).length === 0;
        if (
          exists &&
          !(emptyContainer && typeof current === "object" && current !== null)
        ) {
          return {
            error: `“${key}” clashes with another key that sets the same value.`,
          };
        }
        if (!exists) setOwn(node, step, leaf);
      } else {
        if (exists && (typeof current !== "object" || current === null)) {
          return {
            error: `“${key}” needs a nested value where another key already set a plain value.`,
          };
        }
        if (!exists) setOwn(node, step, containerFor(steps[index + 1]));
        node = (node as Record<string, unknown>)[step as string] as
          Record<string, unknown> | unknown[];
      }
    }
  }

  /** Fills gaps left in lists by missing positions with null. */
  const fillHoles = (value: unknown): unknown => {
    if (Array.isArray(value))
      return Array.from(value, (item) =>
        item === undefined ? null : fillHoles(item),
      );
    if (isJsonObject(value))
      for (const key of Object.keys(value))
        setOwn(value, key, fillHoles(value[key]));
    return value;
  };
  return { value: fillHoles(root ?? {}) };
};

/** Rebuilds nested JSON from flat keys such as customer.address.city. */
export const unflattenJson = (
  value: unknown,
  options: UnflattenOptions,
): FlattenResult => {
  if (options.eachItem && Array.isArray(value)) {
    const items: unknown[] = [];
    for (const [index, item] of value.entries()) {
      if (!isJsonObject(item)) {
        items.push(item);
        continue;
      }
      const result = unflattenOne(item, options);
      if ("error" in result)
        return { error: `Item ${index + 1}: ${result.error}` };
      items.push(result.value);
    }
    return { value: items, keys: items.length, warnings: [] };
  }
  if (!isJsonObject(value))
    return {
      error:
        'Unflattening needs an object whose keys are paths, such as {"a.b": 1}.',
    };
  const result = unflattenOne(value, options);
  return "error" in result
    ? result
    : { value: result.value, keys: Object.keys(value).length, warnings: [] };
};
