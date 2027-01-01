import {
  parseXml,
  type XmlElement,
  type XmlNode,
} from "@/tools/developer/_kit/xml";

import { parseExactJson, repeatedNote, writeExact } from "../_table/exact-json";
import type { JsonError, JsonIndent } from "../_table/format";
import { isJsonObject as isObject } from "../_table/json-path";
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
  | { ok: true; output: string; notes: string[] }
  | { ok: false; error: JsonError };

const NAMED: Readonly<Record<string, string>> = {
  lt: "<",
  gt: ">",
  amp: "&",
  quot: '"',
  apos: "'",
};

/** Replaces references such as &amp; and &#8377; with their characters; `own` holds the ones a DOCTYPE defines. */
const decodeReferences = (
  text: string,
  own: ReadonlyMap<string, string> = new Map(),
): string =>
  text.replace(
    /&(?:#(\d+)|#x([\da-f]+)|([^\s;&]+));/gi,
    (
      whole,
      digits: string | undefined,
      hex: string | undefined,
      name: string | undefined,
    ) =>
      name === undefined
        ? String.fromCodePoint(parseInt(digits ?? hex ?? "", hex ? 16 : 10))
        : (NAMED[name] ?? own.get(name) ?? whole),
  );

/** Reads the entities that a document defines for itself, without opening files. */
const readEntities = (nodes: readonly XmlNode[]): Map<string, string> => {
  const own = new Map<string, string>();
  for (const node of nodes)
    if (node.type === "doctype")
      for (const match of node.raw.matchAll(
        /<!ENTITY\s+([^\s%]+)\s+(?:"([^"]*)"|'([^']*)')\s*>/g,
      ))
        if (!own.has(match[1]))
          own.set(match[1], decodeReferences(match[2] ?? match[3]));
  return own;
};

/** Turns number-like and boolean text into JSON values; 1E5 stays text, as it is more often a code. */
const typeText = (text: string): unknown => {
  if (isStrictNumber(text) && !/e/i.test(text)) return Number(text);
  return text === "true" || text === "false" ? text === "true" : text;
};

/** Turns one element into a JSON value: text, or an object with its attributes, children and text. */
const elementValue = (
  element: XmlElement,
  options: XmlToJsonOptions,
  own: ReadonlyMap<string, string>,
): unknown => {
  /** Drops a namespace prefix when asked. */
  const nameOf = (name: string) =>
    options.removeNamespaces ? name.slice(name.indexOf(":") + 1) : name;
  /** Gives text its type when asked. */
  const typed = (text: string) => (options.typed ? typeText(text) : text);
  const entries = new Map<string, unknown[]>();
  /** Adds a value, making a list of values with the same name. */
  const add = (key: string, value: unknown) => {
    const list = entries.get(key);
    if (list) list.push(value);
    else entries.set(key, [value]);
  };
  if (!options.ignoreAttributes)
    for (const { name, value } of element.attributes)
      if (!options.removeNamespaces || !/^xmlns(?::|$)/.test(name))
        add(
          `${options.attributePrefix}${nameOf(name)}`,
          typed(decodeReferences(value, own).trim()),
        );
  let text = "";
  for (const child of element.children) {
    if (child.type === "element")
      add(nameOf(child.name), elementValue(child, options, own));
    else if (child.type === "text") text += decodeReferences(child.raw, own);
    else if (child.type === "cdata") text += child.raw.slice(9, -3);
  }
  const value = typed(text.trim());
  if (!entries.size) return value;
  if (value !== "") add(TEXT_KEY, value);
  return Object.fromEntries(
    [...entries].map(([key, list]) => [key, list.length > 1 ? list : list[0]]),
  );
};

/** Converts XML to JSON; repeated elements become arrays and attributes get the chosen prefix. */
export const xmlToJson = (
  text: string,
  options: XmlToJsonOptions,
): ConvertResult => {
  if (!text.trim())
    return { ok: false, error: { message: "Enter some XML to get started." } };
  const parsed = parseXml(text);
  if (!parsed.ok) return parsed;
  const root = parsed.value.find((node) => node.type === "element")!;
  const name = options.removeNamespaces
    ? root.name.slice(root.name.indexOf(":") + 1)
    : root.name;
  const { indent } = options;
  return {
    ok: true,
    output: writeExact(
      Object.fromEntries([
        [name, elementValue(root, options, readEntities(parsed.value))],
      ]),
      indent === "none" ? undefined : indent === "tab" ? "\t" : Number(indent),
    ),
    notes: [],
  };
};

/** Makes a key usable as an XML name: letters, digits, `-`, `_`, `.` and one namespace colon, not starting with a digit. */
export const toElementName = (key: string): string => {
  const cleaned = key
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}_.:-]+/gu, "_")
    .replace(/^:|:$|:(?=.*:)/g, "_");
  return /^[\p{L}_]/u.test(cleaned) ? cleaned : `_${cleaned}`;
};

/** Escapes text for an element, or for an attribute, where line breaks would turn into spaces. */
const escapeXml = (text: string, attribute = false): string => {
  const safe = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\r/g, "&#13;");
  return attribute
    ? safe
        .replace(/"/g, "&quot;")
        .replace(/\n/g, "&#10;")
        .replace(/\t/g, "&#9;")
    : safe;
};

/** Writes a value as one or more elements with a name, each on its own line. */
const writeElement = (
  name: string,
  value: unknown,
  options: JsonToXmlOptions,
  before: string,
): string => {
  const { attributePrefix: prefix } = options;
  const unit =
    options.indent === "tab" ? "\t" : " ".repeat(Number(options.indent));
  /** Writes the element with its attributes, text and the lines inside it. */
  const write = (attributes: string, text: string, inside: string) => {
    if (!inside)
      return text
        ? `${before}<${name}${attributes}>${text}</${name}>\n`
        : `${before}<${name}${attributes}/>\n`;
    const line = text && `${before}${unit}${text}\n`;
    return `${before}<${name}${attributes}>\n${line}${inside}${before}</${name}>\n`;
  };
  /** Writes a list as elements with one name; a list inside a list gets items of its own. */
  const writeAll = (key: string, item: unknown, at: string): string =>
    Array.isArray(item)
      ? item
          .map((entry) =>
            writeElement(
              key,
              Array.isArray(entry) ? { item: entry } : entry,
              options,
              at,
            ),
          )
          .join("")
      : writeElement(key, item, options, at);
  if (Array.isArray(value)) return writeAll(name, value, before);
  if (!isObject(value))
    return write("", value === null ? "" : escapeXml(String(value)), "");
  const attributes = new Map<string, string>();
  let text = "";
  let inside = "";
  for (const [key, item] of Object.entries(value)) {
    const nested = isObject(item) || Array.isArray(item);
    if (key === TEXT_KEY && !nested) {
      text = item === null ? "" : escapeXml(String(item));
    } else if (!nested && key.startsWith(prefix) && key !== prefix) {
      attributes.set(
        toElementName(key.slice(prefix.length)),
        item === null ? "" : escapeXml(String(item), true),
      );
    } else {
      const own = key === TEXT_KEY ? "text" : key;
      inside += writeAll(
        toElementName(own.startsWith(prefix) ? own.slice(prefix.length) : own),
        item,
        before + unit,
      );
    }
  }
  return write(
    [...attributes].map(([key, item]) => ` ${key}="${item}"`).join(""),
    text,
    inside,
  );
};

/** Converts JSON to XML, adding a root element when the JSON doesn't have exactly one top-level key. */
export const jsonToXml = (
  text: string,
  options: JsonToXmlOptions,
): ConvertResult => {
  const parsed = parseExactJson(text);
  if (!parsed.ok) return parsed;
  const { value } = parsed;
  const entries = isObject(value) ? Object.entries(value) : [];
  const [key, inner] = entries[0] ?? [];
  // One top-level key is the root itself, unless it is an attribute, text or a list, which can't stand alone.
  const isRoot =
    entries.length === 1 &&
    key !== undefined &&
    key !== TEXT_KEY &&
    !key.startsWith(options.attributePrefix) &&
    !Array.isArray(inner);
  const body = isRoot
    ? writeElement(toElementName(key), inner, options, "")
    : writeElement(
        toElementName(options.rootName || "root"),
        Array.isArray(value) ? { item: value } : value,
        options,
        "",
      );
  const forbidden = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/.exec(
    body,
  )?.[0];
  if (forbidden !== undefined)
    return {
      ok: false,
      error: {
        message: `The JSON holds the invisible character U+${forbidden.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}, which XML doesn't allow. Remove it first.`,
      },
    };
  return {
    ok: true,
    output: options.declaration
      ? `<?xml version="1.0" encoding="UTF-8"?>\n${body}`
      : body,
    notes: repeatedNote(parsed.repeated),
  };
};
