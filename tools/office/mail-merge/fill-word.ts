import { openOffice, type Office } from "@/tools/files/_kit/office";
import { Problem } from "@/tools/files/_kit/problems";
import {
  changeAttribute,
  encodeXml,
  findAll,
  findPath,
  readAttribute,
  removeAll,
  textOf,
  walkXml,
  type XmlNode,
} from "@/tools/files/_kit/xml";

import { findFields, FORMATS, valueOf, type Lookup } from "../_kit/merge";

/** Gives the prefix of an element, such as "w:" for <w:t>. */
const prefixOf = ({ open }: XmlNode): string =>
  /^<([^\s:>/]+:)?/.exec(open)?.[1] ?? "";

/** Makes an element. */
const make = (
  prefix: string,
  name: string,
  children: XmlNode["children"] = [],
  attributes = "",
): XmlNode => ({
  name,
  open: `<${prefix}${name}${attributes}${children.length ? "" : "/"}>`,
  children,
  close: children.length ? `</${prefix}${name}>` : "",
});

/** Makes the text of a run, keeping spaces at its ends. */
const makeText = (prefix: string, text: string): XmlNode => ({
  name: "t",
  open: `<${prefix}t xml:space="preserve">`,
  children: [encodeXml(text)],
  close: `</${prefix}t>`,
});

/** Tells whether a child is an element with this name. */
const isNode = (child: XmlNode | string, name: string): child is XmlNode =>
  typeof child !== "string" && child.name === name;

/** Turns the code of a Word merge field into the way fields are typed here; undefined for other codes. */
const readCode = (code: string): string | undefined => {
  const match = /^\s*MERGEFIELD\s+(?:"([^"]+)"|(\S+))([\s\S]*)$/i.exec(code);
  if (!match) return undefined;
  const isUpper = /\\\*\s*upper/i.test(match[3]);
  return `{{${match[1] ?? match[2]}${isUpper ? "|upper" : ""}}}`;
};

/** Replaces the merge fields that Word makes by typed ones, so that both are filled the same way. */
const flattenFields = (root: XmlNode): void => {
  /** Handles the runs directly in one element. */
  const flatten = (parent: XmlNode) => {
    let depth = 0;
    let start = -1;
    let code = "";
    let isResult = false;
    let isNested = false;
    let result: XmlNode | undefined;
    for (let index = 0; index < parent.children.length; index += 1) {
      const child = parent.children[index];
      if (typeof child === "string") continue;
      if (child.name === "fldSimple") {
        const typed = readCode(readAttribute(child, "w:instr") ?? "");
        if (!typed) continue;
        const run = child.children.find((one) => isNode(one, "r"));
        parent.children[index] = asRun(run, prefixOf(child), typed);
        continue;
      }
      if (child.name !== "r") {
        flatten(child);
        continue;
      }
      let hasEnded = false;
      for (const piece of child.children) {
        if (typeof piece === "string") continue;
        if (piece.name === "fldChar") {
          const type = readAttribute(piece, "w:fldCharType");
          if (type === "begin") {
            depth += 1;
            if (depth === 1) {
              start = index;
              code = "";
              isResult = false;
              isNested = false;
              result = undefined;
            } else isNested = true;
          } else if (type === "separate" && depth === 1) isResult = true;
          else if (type === "end" && depth > 0) {
            depth -= 1;
            hasEnded = depth === 0;
          }
        } else if (piece.name === "instrText" && depth === 1)
          code += textOf(piece);
        else if (piece.name === "t" && isResult) result ??= child;
        else flatten(piece);
      }
      if (!hasEnded || start < 0) continue;
      const typed = isNested ? undefined : readCode(code);
      if (typed) {
        const from = result ?? (parent.children[start] as XmlNode);
        parent.children.splice(
          start,
          index - start + 1,
          asRun(from, prefixOf(child), typed),
        );
        index = start;
      }
      start = -1;
    }
  };
  flatten(root);
};

/** Makes a run with a text and the look of another run. */
const asRun = (
  like: XmlNode | string | undefined,
  prefix: string,
  text: string,
): XmlNode => {
  const look =
    typeof like === "object" &&
    like.children.find((child) => isNode(child, "rPr"));
  return make(prefix, "r", [...(look ? [look] : []), makeText(prefix, text)]);
};

type TextPiece = { node: XmlNode; run: XmlNode; text: string };

/** Collects the texts of a paragraph in order, without those of text boxes in it. */
const piecesOf = (paragraph: XmlNode): TextPiece[] => {
  const pieces: TextPiece[] = [];
  /** Looks through one element. */
  const look = (node: XmlNode) => {
    for (const child of node.children) {
      if (typeof child === "string" || child.name === "p") continue;
      if (child.name === "t")
        pieces.push({ node: child, run: node, text: textOf(child) });
      else look(child);
    }
  };
  look(paragraph);
  return pieces;
};

/** Gives the paragraphs of a part. */
const paragraphsOf = (root: XmlNode): XmlNode[] => findAll(root, "p");

/** Puts a text that may have several lines into its run. */
const writePiece = ({ node, run, text }: TextPiece): void => {
  const prefix = prefixOf(node);
  const lines = text
    .replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, " ")
    .split(/\r\n?|\n/);
  const nodes = lines.flatMap((line, index) => [
    ...(index ? [make(prefix, "br")] : []),
    makeText(prefix, line),
  ]);
  run.children.splice(run.children.indexOf(node), 1, ...nodes);
};

/** Fills the fields of a part. Word often cuts a field into several runs, so the whole paragraph is searched. */
const fillPart = (root: XmlNode, lookup: Lookup): void => {
  for (const paragraph of paragraphsOf(root)) {
    const pieces = piecesOf(paragraph);
    const whole = pieces.map(({ text }) => text).join("");
    // Places are counted in the text as it was. Going backwards keeps those of earlier fields right.
    const lengths = pieces.map(({ text }) => text.length);
    const changed = new Set<TextPiece>();
    for (const field of findFields(whole).reverse()) {
      const value = valueOf(field, lookup);
      if (value === undefined) continue;
      let at = 0;
      let isPlaced = false;
      for (const [index, piece] of pieces.entries()) {
        const start = at;
        const length = lengths[index];
        at += length;
        if (at <= field.start || start >= field.end) continue;
        const from = Math.max(0, field.start - start);
        const to = Math.min(length, field.end - start);
        piece.text =
          piece.text.slice(0, from) +
          (isPlaced ? "" : value) +
          piece.text.slice(to);
        isPlaced = true;
        changed.add(piece);
      }
    }
    changed.forEach(writePiece);
  }
};

export type WordTemplate = {
  office: Office;
  /** Parts that hold fields; the document itself comes first. */
  parts: { key: string; xml: XmlNode }[];
  /** Names of all fields, in the order in which they appear. */
  fields: string[];
  /** Why all letters can't go into one file; blank when they can. */
  whyNotOne: string;
  /** Whether there are Word fields that make decisions, which stay as they are. */
  hasRules: boolean;
};

/** Opens a Word template and looks for its fields. */
export const openTemplate = async (file: Blob): Promise<WordTemplate> => {
  const office = await openOffice(file);
  if (office.kind !== "word")
    throw new Problem("Choose a Word file that ends in .docx.");
  const keys = [
    office.main,
    ...office
      .relations(office.main)
      .filter(
        ({ type, outside }) =>
          !outside && /^(?:header|footer|footnotes|endnotes)$/.test(type),
      )
      .map(({ target }) => target),
  ];
  const parts: WordTemplate["parts"] = [];
  const fields = new Map<string, string>();
  const elsewhere = new Set<string>();
  let hasRules = false;
  for (const key of new Set(keys)) {
    const xml = await office.readXml(key);
    flattenFields(xml);
    hasRules ||= findAll(xml, "instrText").some((node) =>
      /^\s*(?:IF|NEXTIF|SKIPIF|NEXT|ASK|FILLIN)\b/i.test(textOf(node)),
    );
    let count = 0;
    for (const paragraph of paragraphsOf(xml))
      for (const { name, format } of findFields(
        piecesOf(paragraph)
          .map(({ text }) => text)
          .join(""),
      )) {
        count += 1;
        if (!format || format in FORMATS)
          fields.set(
            name.toLowerCase(),
            fields.get(name.toLowerCase()) ?? name,
          );
      }
    if (count && key !== office.main) elsewhere.add(key);
    if (count || key === office.main) parts.push({ key, xml });
  }
  return {
    office,
    parts,
    fields: [...fields.values()],
    whyNotOne: elsewhere.size
      ? "Your template has fields in its header, footer or notes, which are the same for a whole Word file. Save separate files instead."
      : "",
    hasRules,
  };
};

/** Makes the Word file for one row. */
export const fillTemplate = async (
  { office, parts }: WordTemplate,
  lookup: Lookup,
): Promise<Blob> => {
  for (const { key, xml } of parts) {
    const copy = structuredClone(xml);
    fillPart(copy, lookup);
    office.write(key, copy);
  }
  return (await office.save("letter.docx", { quick: true })).data;
};

/** Elements that come before the type of a section, and before its page numbers. */
const BEFORE_TYPE =
  /^(?:headerReference|footerReference|footnotePr|endnotePr)$/;
const BEFORE_NUMBERS =
  /^(?:headerReference|footerReference|footnotePr|endnotePr|type|pgSz|pgMar|paperSrc|pgBorders|lnNumType)$/;

/** Puts an element into a section at the place Word wants. */
const placeIn = (section: XmlNode, node: XmlNode, before: RegExp): void => {
  let at = 0;
  section.children.forEach((child, index) => {
    if (typeof child !== "string" && before.test(child.name)) at = index + 1;
  });
  section.children.splice(at, 0, node);
};

/** Lets a section start on a new page with page number 1. */
const startAfresh = (section: XmlNode): void => {
  const prefix = prefixOf(section);
  if (!section.close) {
    section.open = section.open.replace(/\s*\/>$/, ">");
    section.close = `</${prefix}sectPr>`;
  }
  removeAll(section, ({ name }) => name === "type");
  placeIn(
    section,
    make(prefix, "type", [], ` ${prefix}val="nextPage"`),
    BEFORE_TYPE,
  );
  const numbers = section.children.find((child) => isNode(child, "pgNumType"));
  if (numbers && typeof numbers !== "string") {
    if (readAttribute(numbers, `${prefix}start`) === undefined)
      numbers.open = numbers.open.replace(
        /(\s*\/?>)$/,
        ` ${prefix}start="1"$1`,
      );
  } else
    placeIn(
      section,
      make(prefix, "pgNumType", [], ` ${prefix}start="1"`),
      BEFORE_NUMBERS,
    );
};

/** Makes one Word file with the letters for all rows, each on new pages. */
export const fillTogether = async (
  { office, parts }: WordTemplate,
  lookups: readonly Lookup[],
): Promise<Blob> => {
  const [{ key, xml }] = parts;
  const result = structuredClone(xml);
  const body = findPath(result, "document", "body");
  const pattern = findPath(xml, "document", "body");
  if (!body || !pattern) throw new Problem("This Word file has no text.");
  const prefix = prefixOf(body);
  body.children = [];
  let picture = 1;
  lookups.forEach((lookup, index) => {
    const copy = structuredClone(pattern);
    fillPart(copy, lookup);
    if (index) {
      // Marks and comments may exist only once in a file.
      removeAll(copy, ({ name }) =>
        /^(?:bookmark(?:Start|End)|comment(?:RangeStart|RangeEnd|Reference))$/.test(
          name,
        ),
      );
      walkXml(copy, (node) => {
        if (node.name === "p") {
          changeAttribute(node, "w14:paraId", undefined);
          changeAttribute(node, "w14:textId", undefined);
        }
      });
    }
    walkXml(copy, (node) => {
      if (node.name !== "docPr") return;
      changeAttribute(node, "id", String(picture));
      picture += 1;
    });
    const sections = findAll(copy, "sectPr");
    let last = copy.children.find((child) => isNode(child, "sectPr"));
    if (!last || typeof last === "string") {
      last = make(prefix, "sectPr");
      copy.children.push(last);
      sections.push(last);
    }
    startAfresh(sections[0]);
    if (index < lookups.length - 1) {
      // Inside a file, a section ends with the paragraph that carries its settings.
      const section = last;
      copy.children = copy.children.filter((child) => child !== section);
      const end = copy.children.findLast((child) => typeof child !== "string");
      const carrier = make(prefix, "pPr", [section]);
      const own =
        typeof end === "object" && end.name === "p" && end.close
          ? end
          : undefined;
      const settings = own?.children.find((child) => isNode(child, "pPr"));
      if (own && !settings) own.children.unshift(carrier);
      else if (
        settings &&
        typeof settings !== "string" &&
        settings.close &&
        !settings.children.some((child) => isNode(child, "sectPr"))
      ) {
        const change = settings.children.findIndex((child) =>
          isNode(child, "pPrChange"),
        );
        settings.children.splice(
          change < 0 ? settings.children.length : change,
          0,
          section,
        );
      } else copy.children.push(make(prefix, "p", [carrier]));
    }
    // Not spread into push, which can't take as many arguments as a long file has.
    for (const child of copy.children) body.children.push(child);
  });
  office.write(key, result);
  return (await office.save("letters.docx", { quick: true })).data;
};
