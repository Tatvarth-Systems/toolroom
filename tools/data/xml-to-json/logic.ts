import Builder from "fast-xml-builder";
import { XMLParser } from "fast-xml-parser";
import { SyntaxValidator } from "fast-xml-validator";

import {
  parseJson,
  stringifyJson,
  type JsonError,
  type JsonIndent,
} from "../_table/format";
import { isStrictNumber } from "../_table/table";

export type Direction = "xml-to-json" | "json-to-xml";

/** What goes in front of attribute names in the JSON, e.g. `@id`. */
export type AttributePrefix = "@" | "@_" | "_" | "-";

export const TEXT_KEY = "#text";

export type XmlToJsonOptions = {
  attributePrefix: AttributePrefix;
  ignoreAttributes: boolean;
  /** Plain numbers and true/false become JSON numbers and booleans; codes with leading zeros stay text. */
  typed: boolean;
  /** Drops namespace prefixes such as `soap:` from names. */
  removeNamespaces: boolean;
  indent: JsonIndent;
};

export type JsonToXmlOptions = {
  attributePrefix: AttributePrefix;
  /** Wraps the result when the JSON doesn't have exactly one top-level key. */
  rootName: string;
  declaration: boolean;
  indent: "2" | "4" | "tab";
};

export type ConvertResult =
  { ok: true; output: string } | { ok: false; error: JsonError };

/** Returns whether a value is a plain object. */
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Turns number-like and boolean text into JSON values throughout a parsed document. */
const typeValues = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(typeValues);
  if (isObject(value))
    return Object.fromEntries(
      Object.entries(value).map(([key, inner]) => [key, typeValues(inner)]),
    );
  if (typeof value !== "string") return value;
  if (isStrictNumber(value)) return Number(value);
  if (value === "true" || value === "false") return value === "true";
  return value;
};

/** Converts XML to JSON; repeated elements become arrays and attributes get the chosen prefix. */
export const xmlToJson = (
  text: string,
  options: XmlToJsonOptions,
): ConvertResult => {
  if (!text.trim())
    return { ok: false, error: { message: "Enter some XML to get started." } };
  try {
    SyntaxValidator.validate(text, { allowBooleanAttributes: true });
  } catch (error) {
    const found = error as { message?: string; line?: number; col?: number };
    return {
      ok: false,
      error: {
        message: found.message ?? "This isn't valid XML.",
        line: found.line,
        column: found.col,
      },
    };
  }
  const parser = new XMLParser({
    ignoreAttributes: options.ignoreAttributes,
    attributeNamePrefix: options.attributePrefix,
    textNodeName: TEXT_KEY,
    removeNSPrefix: options.removeNamespaces,
    allowBooleanAttributes: true,
    parseTagValue: false,
    parseAttributeValue: false,
    ignoreDeclaration: true,
    ignorePiTags: true,
    trimValues: true,
  });
  const value = parser.parse(text);
  return {
    ok: true,
    output: stringifyJson(
      options.typed ? typeValues(value) : value,
      options.indent,
    ),
  };
};

/** Makes a key usable as an XML element name: letters, digits, `-`, `_` and `.`, not starting with a digit. */
export const toElementName = (key: string): string => {
  const cleaned = key.trim().replace(/[^\p{L}\p{M}\p{N}_.:-]+/gu, "_");
  return /^[\p{L}_]/u.test(cleaned) ? cleaned : `_${cleaned}`;
};

/** Renames object keys into valid element names, leaving attribute and text keys alone. */
const cleanKeys = (value: unknown, prefix: string): unknown => {
  if (Array.isArray(value)) return value.map((item) => cleanKeys(item, prefix));
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [
      key === TEXT_KEY || key.startsWith(prefix) ? key : toElementName(key),
      cleanKeys(inner, prefix),
    ]),
  );
};

/** Converts JSON to XML, adding a root element when the JSON doesn't have exactly one top-level key. */
export const jsonToXml = (
  text: string,
  options: JsonToXmlOptions,
): ConvertResult => {
  const parsed = parseJson(text);
  if (!parsed.ok) return parsed;
  const root = toElementName(options.rootName || "root");
  let value = cleanKeys(parsed.value, options.attributePrefix);
  if (Array.isArray(value)) value = { [root]: { item: value } };
  else if (!isObject(value) || Object.keys(value).length !== 1)
    value = { [root]: value };
  const builder = new Builder({
    ignoreAttributes: false,
    attributeNamePrefix: options.attributePrefix,
    textNodeName: TEXT_KEY,
    format: true,
    indentBy:
      options.indent === "tab" ? "\t" : " ".repeat(Number(options.indent)),
    suppressEmptyNode: true,
    // A true attribute must still be written as inStock="true": bare attributes aren't valid XML.
    suppressBooleanAttributes: false,
  });
  const body = builder.build(value).trim();
  return {
    ok: true,
    output: options.declaration
      ? `<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`
      : `${body}\n`,
  };
};
