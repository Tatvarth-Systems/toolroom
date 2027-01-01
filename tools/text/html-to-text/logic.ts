import {
  decodeEntities,
  type EntityLookup,
} from "@/tools/developer/html-entity-encoder/logic";

export type LinkStyle = "text" | "with-url";

export type HtmlTextOptions = {
  /** Keep only a link's words, or add its address in brackets after them. */
  links: LinkStyle;
  /** Write an image's alt text where the image was. */
  imageText: boolean;
  /** Looks up entity names the built-in list lacks; the page passes the browser's own. */
  lookup?: EntityLookup;
};

/** Elements whose content is never shown as text. */
const HIDDEN =
  /<(script|style|head|noscript|template|svg|iframe|object|canvas)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const COMMENT = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\?[\s\S]*?\?>/gi;
/** A tag, or a run of text between tags. */
const TOKEN =
  /<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)|</g;

/** Blocks that stand apart from what comes before and after with an empty line. */
const PARAGRAPHS = new Set([
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "blockquote",
  "pre",
  "table",
  "figure",
  "hr",
  "address",
  "fieldset",
  "form",
  "details",
  "dl",
]);
/** Blocks that only need to start on a new line. */
const LINES = new Set([
  "div",
  "section",
  "article",
  "header",
  "footer",
  "main",
  "nav",
  "aside",
  "li",
  "tr",
  "dt",
  "dd",
  "figcaption",
  "caption",
  "summary",
  "legend",
  "ul",
  "ol",
  "option",
  "label",
]);

/** Reads one attribute's value from a tag's attribute text. */
const attribute = (attributes: string, name: string): string | undefined => {
  const match = attributes.match(
    new RegExp(
      `(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
      "i",
    ),
  );
  return match ? (match[1] ?? match[2] ?? match[3]) : undefined;
};

/** Collects output text while keeping track of line breaks. */
const createWriter = () => {
  let out = "";
  return {
    /** Adds text; at the start of a line, leading spaces are dropped. */
    text: (value: string) => {
      if (!out || out.endsWith("\n")) out += value.replace(/^ +/, "");
      else if (out.endsWith(" ") && value.startsWith(" "))
        out += value.slice(1);
      else out += value;
    },
    /** Adds text exactly as given, for preformatted blocks and list markers. */
    raw: (value: string) => {
      out += value;
    },
    /** Makes sure the output ends with at least this many line breaks, unless nothing is written yet. */
    breaks: (count: number) => {
      if (!out) return;
      out = out.replace(/ +$/, "");
      const have = out.match(/\n*$/)?.[0].length ?? 0;
      if (have < count) out += "\n".repeat(count - have);
    },
    /** Returns everything written, without trailing spaces on lines or extra empty lines. */
    result: (): string =>
      out
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim(),
  };
};

const CELL_BLOCKS = /<\/?(?:p|div|br|section|address)\b[^>]*>/gi;

/** Puts the paragraphs inside each cell of a table on one line, as Word and Google Docs write a <p> in every cell. */
const flattenCells = (html: string): string =>
  html.replace(
    /<tr\b[^>]*>(?:(?!<\/?(?:tr|table)\b)[\s\S])*<\/tr\s*>/gi,
    (row) =>
      // A single cell is usually page layout, whose line breaks matter.
      (row.match(/<t[dh]\b/gi)?.length ?? 0) > 1
        ? row.replace(
            /(<t[dh]\b[^>]*>)([\s\S]*?)(?=<\/?t[dhr]\b)/gi,
            (_, open: string, inner: string) =>
              open +
              (/<(?:h[1-6]|ul|ol|pre|blockquote)\b/i.test(inner)
                ? inner
                : inner.replace(CELL_BLOCKS, " ").trim()),
          )
        : row,
  );

/** Turns HTML into readable plain text: paragraphs, line breaks, lists, tables and links are kept in plain form. */
export const htmlToText = (html: string, options: HtmlTextOptions): string => {
  const writer = createWriter();
  const decode = (value: string) =>
    decodeEntities(value, options.lookup).output;
  const lists: { ordered: boolean; count: number }[] = [];
  const links: (string | undefined)[] = [];
  let pre = 0;
  let cellsInRow = 0;

  const source = flattenCells(html.replace(COMMENT, "").replace(HIDDEN, ""));
  for (const match of source.matchAll(TOKEN)) {
    const [, closing, rawName, attributes = "", textRun] = match;
    if (textRun !== undefined || !rawName) {
      const value = textRun ?? "<";
      if (pre) writer.raw(decode(value));
      else writer.text(decode(value.replace(/[ \t\r\n\f]+/g, " ")));
      continue;
    }
    const name = rawName.toLowerCase();

    if (name === "br") {
      writer.raw("\n");
      continue;
    }
    if (name === "img") {
      const alt = attribute(attributes, "alt");
      if (options.imageText && alt?.trim())
        writer.text(` ${decode(alt.trim())} `);
      continue;
    }
    if (name === "pre") pre += closing ? -1 : 1;
    if (PARAGRAPHS.has(name)) writer.breaks(2);
    else if (LINES.has(name)) writer.breaks(1);

    if (closing) {
      if (name === "ul" || name === "ol") lists.pop();
      if (name === "a") {
        const href = links.pop();
        if (options.links === "with-url" && href) writer.text(` (${href})`);
      }
      continue;
    }

    switch (name) {
      case "ul":
      case "ol":
        lists.push({
          ordered: name === "ol",
          count: (Number(attribute(attributes, "start") ?? 1) || 0) - 1,
        });
        break;
      case "li": {
        const list = lists.at(-1);
        const indent = "  ".repeat(Math.max(0, lists.length - 1));
        if (list?.ordered) writer.raw(`${indent}${++list.count}. `);
        else writer.raw(`${indent}• `);
        break;
      }
      case "tr":
        cellsInRow = 0;
        break;
      case "td":
      case "th":
        if (cellsInRow++) writer.raw("\t");
        break;
      case "a": {
        const href = attribute(attributes, "href");
        const useful =
          href && !/^(?:#|javascript:|mailto:$)/i.test(href)
            ? decode(href)
            : undefined;
        links.push(useful?.replace(/^mailto:/i, ""));
        break;
      }
    }
  }
  return writer.result();
};
