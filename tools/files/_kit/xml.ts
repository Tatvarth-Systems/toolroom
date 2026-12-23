import { Problem } from "./problems";

/**
 * An element of an XML file that remembers how it was written, so that `writeXml` gives back
 * every untouched character. Office programs refuse files over details that other readers forgive.
 */
export type XmlNode = {
  /** Name without its prefix, e.g. "blip" for <a:blip>. */
  name: string;
  /** The opening tag as it stands in the file. */
  open: string;
  /** Elements, and everything between them as text. */
  children: (XmlNode | string)[];
  /** The closing tag, or nothing for <a/>. */
  close: string;
};

const TOKEN =
  /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<(\/?)([^\s/>!?]+)[^>"']*(?:"[^"]*"[^>"']*|'[^']*'[^>"']*)*>/g;

const DAMAGED =
  "A part of this file is damaged, so it can't be changed safely.";

/** Takes the prefix off a name. */
const localName = (name: string): string => name.slice(name.indexOf(":") + 1);

/** Reads XML into elements. The result is a nameless element around everything. */
export const parseXml = (text: string): XmlNode => {
  const root: XmlNode = { name: "", open: "", children: [], close: "" };
  const path = [root];
  let at = 0;
  for (const match of text.matchAll(TOKEN)) {
    const [token, slash, name] = match;
    // Comments and the like stay part of the text around them.
    if (!name) continue;
    const parent = path.at(-1)!;
    if (match.index > at) parent.children.push(text.slice(at, match.index));
    at = match.index + token.length;
    if (slash) {
      if (path.length < 2 || parent.name !== localName(name))
        throw new Problem(DAMAGED);
      parent.close = token;
      path.pop();
      continue;
    }
    const node = {
      name: localName(name),
      open: token,
      children: [],
      close: "",
    };
    parent.children.push(node);
    if (!token.endsWith("/>")) path.push(node);
  }
  if (path.length > 1) throw new Problem(DAMAGED);
  if (at < text.length) root.children.push(text.slice(at));
  return root;
};

/** Writes elements as XML. */
export const writeXml = (root: XmlNode): string => {
  const parts: string[] = [];
  /** Adds an element with everything in it. */
  const add = (node: XmlNode) => {
    parts.push(node.open);
    for (const child of node.children)
      if (typeof child === "string") parts.push(child);
      else add(child);
    parts.push(node.close);
  };
  add(root);
  return parts.join("");
};

const ENTITIES: Record<string, string> = {
  lt: "<",
  gt: ">",
  amp: "&",
  quot: '"',
  apos: "'",
};

/** Turns &amp; and the like into the characters they stand for. */
const decode = (text: string): string =>
  text.replace(/&(#x?[\da-f]+|\w+);/gi, (whole, name: string) => {
    if (name[0] !== "#") return ENTITIES[name] ?? whole;
    const code = /^#x/i.test(name)
      ? parseInt(name.slice(2), 16)
      : Number(name.slice(1));
    return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });

/** Makes text safe to stand in XML. */
export const encodeXml = (text: string): string =>
  text.replace(
    /[<>&"]/g,
    (sign) =>
      ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[sign]!,
  );

const ATTRIBUTE = /\s([^\s=/<>"']+)\s*=\s*("[^"]*"|'[^']*')/g;

/** Tells whether an attribute is the wanted one: "id" only without a prefix, "r:id" with any prefix. */
const isNamed = (found: string, wanted: string): boolean =>
  wanted.includes(":")
    ? found.includes(":") && localName(found) === localName(wanted)
    : found === wanted;

/** Reads an attribute. */
export const readAttribute = (
  { open }: XmlNode,
  name: string,
): string | undefined => {
  for (const [, found, value] of open.matchAll(ATTRIBUTE))
    if (isNamed(found, name)) return decode(value.slice(1, -1));
  return undefined;
};

/** Changes attributes that are there; undefined takes them out. */
export const changeAttribute = (
  node: XmlNode,
  name: string,
  value: string | undefined,
): void => {
  node.open = node.open.replace(ATTRIBUTE, (whole, found: string) => {
    if (!isNamed(found, name)) return whole;
    return value === undefined ? "" : ` ${found}="${encodeXml(value)}"`;
  });
};

/** Goes through all elements below one, outer ones first. */
export const walkXml = (
  node: XmlNode,
  visit: (node: XmlNode, parent: XmlNode) => void,
): void => {
  for (const child of node.children)
    if (typeof child !== "string") {
      visit(child, node);
      walkXml(child, visit);
    }
};

/** Finds all elements with a name, at any depth. */
export const findAll = (node: XmlNode, name: string): XmlNode[] => {
  const found: XmlNode[] = [];
  walkXml(node, (one) => {
    if (one.name === name) found.push(one);
  });
  return found;
};

/** Finds an element by the names on the way to it, each directly in the one before. */
export const findPath = (
  node: XmlNode | undefined,
  ...names: string[]
): XmlNode | undefined => {
  let current = node;
  for (const name of names)
    current = current?.children.find(
      (child): child is XmlNode =>
        typeof child !== "string" && child.name === name,
    );
  return current;
};

/** Takes out all elements that fit, at any depth, and says how many. */
export const removeAll = (
  node: XmlNode,
  fits: (node: XmlNode) => boolean,
): number => {
  let count = 0;
  /** Cleans one element and what is left in it. */
  const clean = (one: XmlNode) => {
    one.children = one.children.filter((child) => {
      if (typeof child === "string") return true;
      if (fits(child)) {
        count += 1;
        return false;
      }
      clean(child);
      return true;
    });
  };
  clean(node);
  return count;
};

/** Gives the text in an element, without tags. */
export const textOf = (node: XmlNode): string =>
  node.children
    .map((child) =>
      typeof child === "string"
        ? decode(
            child
              .replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>/g, "")
              .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1"),
          )
        : textOf(child),
    )
    .join("");
