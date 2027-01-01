import { ExactNumber } from "../_table/exact-json";
import { isJsonObject } from "../_table/json-path";

export type Draft = "2020-12" | "07";

export type SchemaOptions = {
  draft: Draft;
  /** Mark a field required when it appears in every object seen at that place. */
  required: boolean;
  /** Detect string formats such as email, date-time and uri. */
  formats: boolean;
  /** Disallow keys that aren't listed (additionalProperties: false). */
  strict: boolean;
  /** Add the first value seen as an example for plain values. */
  examples: boolean;
  /** Treat each item of a top-level list as a separate sample of the same record. */
  itemsAsSamples: boolean;
  title: string;
};

type TypeName =
  "null" | "boolean" | "integer" | "number" | "string" | "object" | "array";

/** What has been seen at one place in the samples. */
type Shape = {
  /** Values added here; for a property, the number of objects that had the key. */
  seen: number;
  types: Set<TypeName>;
  objects: number;
  properties: Map<string, Shape>;
  items: Shape | null;
  /** Formats every string so far has matched; null until the first string. */
  formats: Set<string> | null;
  example?: unknown;
};

const TYPE_ORDER: TypeName[] = [
  "object",
  "array",
  "string",
  "number",
  "integer",
  "boolean",
  "null",
];

const SCHEMA_URL: Record<Draft, string> = {
  "2020-12": "https://json-schema.org/draft/2020-12/schema",
  "07": "http://json-schema.org/draft-07/schema#",
};

/** Checks a calendar date, so 2026-02-30 isn't taken for a date. */
const validDate = (year: number, month: number, day: number) => {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const FORMAT_TESTS: [string, (value: string) => boolean][] = [
  [
    "date-time",
    (value) => {
      const match =
        /^(\d{4})-(\d{2})-(\d{2})[Tt](\d{2}):(\d{2}):(\d{2})(\.\d+)?([Zz]|[+-](\d{2}):(\d{2}))$/.exec(
          value,
        );
      return (
        !!match &&
        validDate(+match[1], +match[2], +match[3]) &&
        +match[4] < 24 &&
        +match[5] < 60 &&
        (+match[6] < 60 ||
          // A leap second can only be the last one of a day.
          (/^60$/.test(match[6]) && /T23:59:60(?:\.\d+)?Z$/i.test(value))) &&
        +(match[9] ?? 0) < 24 &&
        +(match[10] ?? 0) < 60
      );
    },
  ],
  [
    "date",
    (value) => {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      return !!match && validDate(+match[1], +match[2], +match[3]);
    },
  ],
  [
    "email",
    (value) =>
      /^[\w!#$%&'*+/=?^`{|}~-]+(?:\.[\w!#$%&'*+/=?^`{|}~-]+)*@(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z\d][a-z\d-]{0,61}[a-z\d]$/i.test(
        value,
      ),
  ],
  [
    "uuid",
    (value) =>
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        value,
      ),
  ],
  [
    "uri",
    // Only characters that RFC 3986 allows: validators refuse पुणे, { } and | in a uri.
    (value) =>
      /^[a-z][a-z\d+.-]*:\/\/(?:[\w.~:@!$&'()*+,;=[\]-]|%[\da-f]{2})+(?:[/?#](?:[\w.~:@!$&'()*+,;=/?-]|%[\da-f]{2})*)*$/i.test(
        value,
      ),
  ],
  [
    "ipv4",
    (value) =>
      /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/.test(
        value,
      ),
  ],
];

/** Lists the formats a string matches. */
export const detectFormats = (value: string): Set<string> =>
  new Set(FORMAT_TESTS.filter(([, test]) => test(value)).map(([name]) => name));

/** Starts an empty shape. */
const emptyShape = (): Shape => ({
  seen: 0,
  types: new Set(),
  objects: 0,
  properties: new Map(),
  items: null,
  formats: null,
});

/** Adds one value to a shape, recursing into objects and lists. */
const addValue = (shape: Shape, value: unknown) => {
  shape.seen += 1;
  if (value === null) shape.types.add("null");
  else if (Array.isArray(value)) {
    shape.types.add("array");
    shape.items ??= emptyShape();
    for (const item of value) addValue(shape.items, item);
  } else if (isJsonObject(value)) {
    shape.types.add("object");
    shape.objects += 1;
    for (const [key, child] of Object.entries(value)) {
      if (!shape.properties.has(key)) shape.properties.set(key, emptyShape());
      addValue(shape.properties.get(key)!, child);
    }
  } else {
    if (typeof value === "string") {
      shape.types.add("string");
      const found = detectFormats(value);
      shape.formats = shape.formats
        ? new Set([...shape.formats].filter((format) => found.has(format)))
        : found;
    } else if (value instanceof ExactNumber) {
      // 120.0 is written as a decimal, so the next value may well be 120.5.
      shape.types.add(/^-?\d+$/.test(value.text) ? "integer" : "number");
    } else if (typeof value === "number") {
      shape.types.add(Number.isInteger(value) ? "integer" : "number");
    } else if (typeof value === "boolean") {
      shape.types.add("boolean");
    }
    if (!("example" in shape)) shape.example = value;
  }
};

/** Turns a shape into a JSON Schema object. */
const toSchema = (
  shape: Shape,
  options: SchemaOptions,
): Record<string, unknown> => {
  const types = new Set(shape.types);
  if (types.has("number")) types.delete("integer");
  const ordered = TYPE_ORDER.filter((type) => types.has(type));
  const schema: Record<string, unknown> = {};
  if (ordered.length === 1) schema.type = ordered[0];
  else if (ordered.length > 1) schema.type = ordered;

  if (types.has("object")) {
    const properties: Record<string, unknown> = {};
    for (const [key, child] of shape.properties) {
      Object.defineProperty(properties, key, {
        value: toSchema(child, options),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    schema.properties = properties;
    if (options.required) {
      const required = [...shape.properties.keys()].filter(
        (key) => shape.properties.get(key)!.seen === shape.objects,
      );
      if (required.length) schema.required = required;
    }
    if (options.strict) schema.additionalProperties = false;
  }
  if (types.has("array") && shape.items && shape.items.types.size) {
    schema.items = toSchema(shape.items, options);
  }
  if (options.formats && types.has("string") && shape.formats?.size) {
    schema.format = FORMAT_TESTS.map(([name]) => name).find((name) =>
      shape.formats!.has(name),
    );
  }
  if (
    options.examples &&
    "example" in shape &&
    !types.has("object") &&
    !types.has("array")
  ) {
    schema.examples = [shape.example];
  }
  return schema;
};

/** Infers a JSON Schema that every sample matches. */
export const generateSchema = (
  value: unknown,
  options: SchemaOptions,
): Record<string, unknown> => {
  const samples =
    options.itemsAsSamples && Array.isArray(value) ? value : [value];
  const root = emptyShape();
  for (const sample of samples) addValue(root, sample);
  const schema = toSchema(root, options);
  return {
    $schema: SCHEMA_URL[options.draft],
    ...(options.title.trim() && { title: options.title.trim() }),
    ...schema,
  };
};
