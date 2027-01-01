/** HTML to Markdown with turndown. It needs a DOM to read HTML, so load this module in the browser only. */
import TurndownService from "turndown";

import type { MarkdownStyle } from "./options";

type Cell = HTMLTableCellElement;

/** Elements whose content is code, chrome or a control, not text to keep. */
const REMOVED: ReadonlySet<string> = new Set(
  "SCRIPT STYLE NOSCRIPT TEMPLATE HEAD META LINK TITLE IFRAME OBJECT EMBED SVG CANVAS BUTTON SELECT TEXTAREA".split(
    " ",
  ),
);

/** Reads an inline style property, such as font-weight, from an element. */
const styleOf = (node: HTMLElement, property: string): string =>
  node.style?.getPropertyValue(property).trim().toLowerCase() ?? "";

/** True for a bold weight written as a word or a number. */
const isBold = (weight: string): boolean =>
  weight === "bold" || weight === "bolder" || Number(weight) >= 600;

/** Reads a cell's alignment from its align attribute or its style. */
const alignment = (cell: Cell | undefined): string => {
  const align = (
    cell?.getAttribute("align") ||
    (cell && styleOf(cell, "text-align")) ||
    ""
  ).toLowerCase();
  if (align === "center") return ":---:";
  if (align === "right") return "---:";
  if (align === "left") return ":---";
  return "---";
};

/** Adds the GitHub flavoured rules: tables, strikethrough, task boxes, and bold or italic written as styles. */
const addRules = (
  service: TurndownService,
  style: MarkdownStyle,
  cellService?: TurndownService,
) => {
  // "- item" rather than turndown's "-   item"; nested lines are indented to line up under the text.
  service.addRule("listItem", {
    filter: "li",
    replacement: (content, node) => {
      const parent = node.parentNode as HTMLElement | null;
      let prefix = `${style.bullet} `;
      if (parent?.nodeName === "OL") {
        const from = Number(parent.getAttribute("start") ?? 1);
        const start = Number.isInteger(from) && from >= 0 ? from : 1;
        prefix = `${start + [...parent.children].indexOf(node as Element)}. `;
      }
      const body = content
        .replace(/^\n+/, "")
        .replace(/\n+$/, "\n")
        // Indent only lines with text, so the item still ends with a bare line break.
        .replace(/\n(?=.)/g, `\n${" ".repeat(prefix.length)}`);
      return `${prefix}${body}${node.nextSibling && !body.endsWith("\n") ? "\n" : ""}`;
    },
  });

  service.addRule("strikethrough", {
    filter: (node) => ["DEL", "S", "STRIKE"].includes(node.nodeName),
    replacement: (content) => (content.trim() ? `~~${content}~~` : content),
  });

  service.addRule("taskBox", {
    filter: (node) =>
      node.nodeName === "INPUT" &&
      (node as HTMLInputElement).type === "checkbox" &&
      node.parentNode?.nodeName === "LI",
    replacement: (_, node) =>
      (node as HTMLInputElement).checked ? "[x] " : "[ ] ",
  });

  // Google Docs wraps copied text in <b style="font-weight:normal">, and writes bold and italic as styles.
  service.addRule("styledText", {
    filter: (node) =>
      ["B", "STRONG", "SPAN", "I", "EM"].includes(node.nodeName) &&
      Boolean((node as HTMLElement).getAttribute("style")),
    replacement: (content, node) => {
      const element = node as HTMLElement;
      const weight = styleOf(element, "font-weight");
      const named = element.nodeName;
      const bold = weight
        ? isBold(weight)
        : named === "B" || named === "STRONG";
      const fontStyle = styleOf(element, "font-style");
      const italic = fontStyle
        ? fontStyle === "italic"
        : named === "I" || named === "EM";
      const struck = styleOf(element, "text-decoration").includes(
        "line-through",
      );
      const text = content.trim();
      if (!text) return content;
      let out = text;
      if (struck) out = `~~${out}~~`;
      if (italic) out = `${style.emphasis}${out}${style.emphasis}`;
      if (bold) out = `${style.strong}${out}${style.strong}`;
      // Keep the spaces that were inside the styled text outside the markers.
      return `${/^\s/.test(content) ? " " : ""}${out}${/\s$/.test(content) ? " " : ""}`;
    },
  });

  if (!style.tables) {
    service.keep(["table"]);
    return;
  }
  // A layout table that holds another table is read as plain blocks. Added first, so the
  // table rule below, which turndown tries before it, handles ordinary tables.
  service.addRule("layoutTable", {
    filter: ["table", "thead", "tbody", "tfoot", "tr", "th", "td"],
    replacement: (content) => `\n\n${content}\n\n`,
  });
  service.addRule("table", {
    filter: (node) =>
      node.nodeName === "TABLE" &&
      !(node as HTMLElement).querySelector("table"),
    replacement: (_, node) => {
      const rows = [...(node as HTMLTableElement).rows];
      if (!rows.length) return "";
      // Cells that reach down from a row above, by column, with the rows they still cover.
      const below: number[] = [];
      const cells = rows.map((row) => {
        const line: string[] = [];
        /** Leaves columns empty that a cell from above still covers. */
        const skip = () => {
          while (below[line.length] > 0) {
            below[line.length]--;
            line.push("");
          }
        };
        for (const cell of row.cells) {
          skip();
          const text = (cellService ?? service)
            .turndown(cell.innerHTML)
            .replace(/\n+/g, "<br>")
            .replace(/\|/g, "\\|")
            .trim();
          // A cell spanning columns becomes that cell followed by empty ones, so columns line up.
          for (let column = 0; column < Math.max(1, cell.colSpan); column++) {
            below[line.length] =
              (cell.rowSpan === 0 ? rows.length : cell.rowSpan) - 1;
            line.push(column ? "" : text);
          }
        }
        skip();
        return line;
      });
      const width = Math.max(...cells.map((row) => row.length));
      /** Writes one table row, padded to the full width. */
      const line = (row: string[]) =>
        `| ${[...row, ...Array<string>(width - row.length).fill("")].join(" | ")} |`;
      const head = rows[0].cells;
      const rule = Array.from({ length: width }, (_, i) => alignment(head[i]));
      const caption = (node as HTMLTableElement).caption;
      const title = caption
        ? `${service.turndown(caption.innerHTML).replace(/\n+/g, " ").trim()}\n\n`
        : "";
      return `\n\n${title}${line(cells[0])}\n| ${rule.join(" | ")} |\n${cells.slice(1).map(line).join("\n")}\n\n`;
    },
  });
};

/** Makes the converter; table cells get one of their own, because numbered links would start again in each cell. */
const createService = (
  style: MarkdownStyle,
  inCells = false,
): TurndownService => {
  const service = new TurndownService({
    headingStyle: style.headings,
    bulletListMarker: style.bullet,
    codeBlockStyle: style.codeBlocks,
    fence: "```",
    emDelimiter: style.emphasis,
    strongDelimiter: style.strong,
    linkStyle: inCells ? "inlined" : style.links,
    hr: "---",
  });
  // Turndown keeps one list of numbered links for all converters and writes it out after each run.
  if (inCells)
    service.rules.array = service.rules.array.filter(
      (rule) => !("append" in rule),
    );
  service.remove((node) => REMOVED.has(node.nodeName));
  // Turndown's own image rule runs before remove(), so leaving images out needs a rule.
  if (!style.images)
    service.addRule("noImages", { filter: "img", replacement: () => "" });
  addRules(service, style, inCells ? undefined : createService(style, true));
  return service;
};

/** Removes spaces at the ends of lines and extra empty lines, but not in code blocks or the two spaces that stand for <br>. */
const tidy = (markdown: string): string => {
  let inCode = false;
  let blank = 0;
  const out: string[] = [];
  const lines = markdown.split("\n");
  lines.forEach((line, index) => {
    const fence = /^\s*(?:[-*+]\s+|\d+\.\s+|>\s*)*(?:```|~~~)/.test(line);
    if (inCode && !fence) {
      out.push(line);
      return;
    }
    if (fence) inCode = !inCode;
    const text = line.trimEnd();
    blank = text ? 0 : blank + 1;
    if (blank > 1) return;
    const isBreak =
      text && /[^ ] {2}$/.test(line) && (lines[index + 1] ?? "").trim();
    out.push(isBreak ? `${text}  ` : text);
  });
  return out.join("\n").trim();
};

/** Converts HTML, such as a web page, an email or text copied from Google Docs or Word, to Markdown. */
export const htmlToMarkdown = (html: string, style: MarkdownStyle): string => {
  const service = createService(style);
  // Word adds empty <o:p> paragraphs and conditional comments.
  const cleaned = html
    .replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi, "")
    .replace(/<\/?o:p>/gi, "");
  return tidy(
    service
      .turndown(cleaned)
      .replace(/^(\s*(?:[-*+]|\d+\.)\s+\[[ x]\]) +/gm, "$1 "),
  );
};
