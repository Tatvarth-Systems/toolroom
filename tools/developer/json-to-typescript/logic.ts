import { isJsonObject } from "@/tools/data/_table/json-path";
import {
  generateSchema,
  type SchemaOptions,
} from "@/tools/data/json-schema-generator/logic";

import { singular, toGoName, toTypeName } from "./names";

export type CodeTarget = "interface" | "type" | "zod" | "go";

export type CodeOptions = { target: CodeTarget; rootName: string };

/** The part of a JSON Schema that the schema generator writes and this tool reads. */
type Schema = {
  type?: string | string[];
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
};

/** A type in the data, with every object replaced by a reference to a named one. */
type Shape =
  | { kind: "unknown" | "string" | "boolean" | "integer" | "number" }
  | { kind: "named"; name: string }
  | { kind: "list" | "record"; item: Shape }
  | { kind: "union"; options: Shape[] };

/** A type that may also be null. */
type Slot = { shape: Shape; nullable: boolean };
type Field = Slot & { key: string; optional: boolean };
type NamedType = { name: string; fields: Field[] };

/** Stands in for the keys of an object that is used as a lookup by ID. */
const ANY_KEY = "\u0000any";
const ID_KEY =
  /^(?:\d+|[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}|[\da-f]{24}|\d{4}-\d{2}-\d{2})$/i;
const SCHEMA_OPTIONS: SchemaOptions = {
  draft: "2020-12",
  required: true,
  formats: false,
  strict: false,
  examples: false,
  itemsAsSamples: false,
  title: "",
};

/** Replaces the keys of ID lookups such as {"101": …, "102": …}, so their values are merged into one type. */
const mergeLookups = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(mergeLookups);
  if (!isJsonObject(value)) return value;
  const entries = Object.entries(value);
  if (entries.length > 1 && entries.every(([key]) => ID_KEY.test(key)))
    return { [ANY_KEY]: entries.map(([, item]) => mergeLookups(item)) };
  return Object.fromEntries(
    entries.map(([key, item]) => [key, mergeLookups(item)]),
  );
};

/** Returns whether an object was a lookup in one place and an ordinary object in another. */
const mixesLookups = (schema: Schema): boolean => {
  const properties = Object.entries(schema.properties ?? {});
  return (
    (properties.length > 1 && properties.some(([key]) => key === ANY_KEY)) ||
    properties.some(([, child]) => mixesLookups(child)) ||
    (!!schema.items && mixesLookups(schema.items))
  );
};

/** Turns a value into named types, with the types an object needs listed before it. */
const buildTypes = (
  value: unknown,
  rootName: string,
): { root: Slot; rootName: string; types: NamedType[] } => {
  let schema: Schema = generateSchema(mergeLookups(value), SCHEMA_OPTIONS);
  if (mixesLookups(schema)) schema = generateSchema(value, SCHEMA_OPTIONS);
  const types: NamedType[] = [];
  const known = new Map<string, string>();
  const root = toTypeName(rootName) || "Root";
  // A list or plain value takes the root name itself, so its items need another one.
  const used = new Set<string>(isJsonObject(value) ? [] : [root]);

  /** Picks a name that isn't taken, trying the parent's name before adding a number. */
  const freeName = (wanted: string, parent: string): string => {
    const base = wanted || `${parent}Item`;
    const choices = [base, `${parent}${base}`];
    const free = choices.find((name) => !used.has(name));
    if (free) return free;
    let number = 2;
    while (used.has(`${base}${number}`)) number += 1;
    return `${base}${number}`;
  };

  /** Reads one place in the schema, naming the objects found there. */
  const read = (node: Schema, wanted: string, parent: string): Slot => {
    const names = [node.type ?? []].flat();
    const shapes = names
      .filter((name) => name !== "null")
      .map((name): Shape => {
        if (name === "array")
          return {
            kind: "list",
            item: asShape(read(node.items ?? {}, singular(wanted), parent)),
          };
        if (name !== "object")
          return { kind: name as "string" | "boolean" | "integer" | "number" };
        const properties = Object.entries(node.properties ?? {});
        if (!properties.length)
          return { kind: "record", item: { kind: "unknown" } };
        if (properties[0][0] === ANY_KEY)
          return {
            kind: "record",
            item: asShape(
              read(properties[0][1].items ?? {}, singular(wanted), parent),
            ),
          };
        // The same fields in two places become one shared type.
        const signature = JSON.stringify(node.properties) + node.required;
        const same = known.get(signature);
        if (same) return { kind: "named", name: same };
        const own = freeName(wanted, parent);
        used.add(own);
        known.set(signature, own);
        const required = new Set(node.required);
        const fields = properties.map(([key, child]) => ({
          key,
          optional: !required.has(key),
          ...read(child, toTypeName(key), own),
        }));
        types.push({ name: own, fields });
        return { kind: "named", name: own };
      });
    return {
      nullable: names.includes("null"),
      shape:
        shapes.length > 1
          ? { kind: "union", options: shapes }
          : (shapes[0] ?? { kind: "unknown" }),
    };
  };
  /** Folds "may be null" into a type, for list items, which have no field to carry it. */
  const asShape = ({ shape, nullable }: Slot): Shape =>
    nullable ? { kind: "union", options: [shape, NULL] } : shape;

  const one = singular(root);
  const wantedRoot = isJsonObject(value)
    ? root
    : one === root
      ? `${root}Item`
      : one;
  return { root: read(schema, wantedRoot, root), rootName: root, types };
};

/** Marks null inside a union. */
const NULL: Shape = { kind: "named", name: "null" };

/** Writes a property name, in quotes when it isn't a plain identifier. */
const propertyName = (key: string): string =>
  /^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(key) ? key : JSON.stringify(key);

/** Writes a type as TypeScript. */
const typescriptType = ({ shape, nullable }: Slot): string => {
  if (nullable)
    // Nothing but null was seen, so the real type can't be known.
    return shape.kind === "unknown"
      ? "null"
      : `${typescriptType({ shape, nullable: false })} | null`;
  if (shape.kind === "named") return shape.name;
  if (shape.kind === "integer") return "number";
  if (shape.kind === "record")
    return `Record<string, ${typescriptType({ shape: shape.item, nullable })}>`;
  if (shape.kind === "list") {
    const item = typescriptType({ shape: shape.item, nullable });
    return shape.item.kind === "union" ? `(${item})[]` : `${item}[]`;
  }
  if (shape.kind === "union")
    return shape.options
      .map((option) => typescriptType({ shape: option, nullable }))
      .filter((text, _, all) => text !== "unknown" || all.length < 2)
      .join(" | ");
  return shape.kind;
};

/** Writes a type as a Zod schema. */
const zodType = ({ shape, nullable }: Slot): string => {
  if (nullable)
    return shape.kind === "unknown"
      ? "z.null()"
      : `${zodType({ shape, nullable: false })}.nullable()`;
  if (shape.kind === "named")
    return shape === NULL ? "z.null()" : `${shape.name}Schema`;
  if (shape.kind === "integer") return "z.number().int()";
  if (shape.kind === "record")
    return `z.record(z.string(), ${zodType({ shape: shape.item, nullable })})`;
  if (shape.kind === "list")
    return `z.array(${zodType({ shape: shape.item, nullable })})`;
  if (shape.kind === "union") {
    const isNullable = shape.options.includes(NULL);
    const options = shape.options.filter((option) => option !== NULL);
    if (isNullable)
      return zodType({
        shape: options.length > 1 ? { kind: "union", options } : options[0],
        nullable: true,
      });
    return `z.union([${options.map((option) => zodType({ shape: option, nullable })).join(", ")}])`;
  }
  return `z.${shape.kind}()`;
};

/** Writes a type as Go; a pointer marks a value that may be missing or null. */
const goType = ({ shape, nullable }: Slot, optional = false): string => {
  if (shape.kind === "union") {
    const options = shape.options.filter((option) => option !== NULL);
    // Go has no unions, so a mix of types can only be any.
    return options.length === 1
      ? goType({ shape: options[0], nullable: true }, optional)
      : "any";
  }
  if (shape.kind === "unknown") return "any";
  if (shape.kind === "list")
    return `[]${goType({ shape: shape.item, nullable: false })}`;
  if (shape.kind === "record")
    return `map[string]${goType({ shape: shape.item, nullable: false })}`;
  const name =
    shape.kind === "named"
      ? shape.name
      : {
          string: "string",
          boolean: "bool",
          integer: "int64",
          number: "float64",
        }[shape.kind];
  return nullable || optional ? `*${name}` : name;
};

/** Writes a Go struct with its columns lined up the way gofmt does. */
const goStruct = ({ name, fields }: NamedType): string => {
  const taken = new Set<string>();
  const rows = fields.map((field) => {
    const base = toGoName(field.key) || "Field";
    let own = base;
    for (let number = 2; taken.has(own); number++) own = `${base}${number}`;
    taken.add(own);
    return {
      own,
      type: goType(field, field.optional),
      // A struct tag can't hold these characters, so such a key needs custom code.
      tag: /["`\\,]/.test(field.key)
        ? `\`json:"-"\` // The key ${JSON.stringify(field.key)} can't be written as a tag.`
        : `\`json:"${field.key}${field.optional ? ",omitempty" : field.key === "-" ? "," : ""}"\``,
    };
  });
  const nameWidth = Math.max(...rows.map((row) => row.own.length));
  const typeWidth = Math.max(...rows.map((row) => row.type.length));
  return `type ${name} struct {\n${rows
    .map(
      (row) =>
        `\t${row.own.padEnd(nameWidth)} ${row.type.padEnd(typeWidth)} ${row.tag}`,
    )
    .join("\n")}\n}`;
};

/** Writes types, a Zod schema or Go structs that every value in the sample fits. */
export const generateCode = (value: unknown, options: CodeOptions): string => {
  const { root, rootName, types } = buildTypes(value, options.rootName);
  const { target } = options;
  const rootIsObject =
    root.shape.kind === "named" && root.shape.name === rootName;

  if (target === "zod") {
    /** Writes a schema and the type that belongs to it. */
    const declare = (name: string, schema: string) =>
      `export const ${name}Schema = ${schema};\nexport type ${name} = z.infer<typeof ${name}Schema>;`;
    return `${[
      'import { z } from "zod";',
      ...types.map(({ name, fields }) =>
        declare(
          name,
          `z.object({\n${fields
            .map(
              (field) =>
                `  ${propertyName(field.key)}: ${zodType(field)}${field.optional ? ".optional()" : ""},`,
            )
            .join("\n")}\n})`,
        ),
      ),
      ...(rootIsObject ? [] : [declare(rootName, zodType(root))]),
    ].join("\n\n")}\n`;
  }

  // Readers want the outermost type first; only Zod needs the opposite order.
  const ordered = [...types].reverse();
  if (target === "go")
    return `${[
      ...(rootIsObject ? [] : [`type ${rootName} ${goType(root)}`]),
      ...ordered.map(goStruct),
    ].join("\n\n")}\n`;

  return `${[
    ...(rootIsObject
      ? []
      : [`export type ${rootName} = ${typescriptType(root)};`]),
    ...ordered.map(({ name, fields }) => {
      const body = `{\n${fields
        .map(
          (field) =>
            `  ${propertyName(field.key)}${field.optional ? "?" : ""}: ${typescriptType(field)};`,
        )
        .join("\n")}\n}`;
      return target === "interface"
        ? `export interface ${name} ${body}`
        : `export type ${name} = ${body};`;
    }),
  ].join("\n\n")}\n`;
};
