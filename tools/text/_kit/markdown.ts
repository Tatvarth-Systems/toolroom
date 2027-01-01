/**
 * Markdown to HTML with marked, and HTML cleaning with DOMPurify. Both are large and need a browser,
 * so load this module through `useBrowserModule` or a dynamic import, never from the server.
 */
import DOMPurify from "dompurify";
import { Marked, Parser, type Tokens } from "marked";

import { headingSlug } from "./markdown-text";

export type MarkdownOptions = {
  /** Treat a single line break as a break, as GitHub comments do. */
  breaks: boolean;
  /** Give headings anchor IDs, as GitHub does, so links like #setup work. */
  headingIds: boolean;
  /** Put before every heading ID, so a preview's IDs can't clash with the page around it. */
  idPrefix?: string;
};

/** Decodes the few entities marked writes, so heading text can be turned into an anchor. */
const decode = (html: string): string =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** Converts Markdown (GitHub flavoured: tables, task lists, strikethrough, autolinks) to HTML. */
export const renderMarkdown = (
  markdown: string,
  options: MarkdownOptions,
): string => {
  const seen = new Map<string, number>();
  const marked = new Marked(
    { gfm: true, breaks: options.breaks, async: false },
    {
      tokenizer: {
        // A footnote looks like the address of a link, and its text would vanish. Undefined leaves it as text.
        def: (source: string) =>
          /^ {0,3}\[\^/.test(source) ? undefined : false,
      },
      renderer: {
        heading: ({ tokens, depth }: Tokens.Heading) => {
          if (!options.headingIds) return false;
          const inner = Parser.parseInline(tokens);
          const id = `${options.idPrefix ?? ""}${headingSlug(decode(inner), seen)}`;
          return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
        },
      },
    },
  );
  return marked.parse(markdown, { async: false });
};

// DOMPurify drops an ID that is also a name in the page's own code, such as "links" or "title".
// On a heading it can do no harm there, and links to the heading need it.
if (typeof window !== "undefined")
  DOMPurify.addHook("uponSanitizeAttribute", (node, data) => {
    if (data.attrName === "id" && /^H[1-6]$/.test(node.nodeName))
      data.forceKeepAttr = true;
  });

/** Removes scripts, event handlers, javascript: links, frames and style blocks, keeping ordinary HTML. */
export const sanitizeHtml = (html: string): string =>
  DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style"],
  });

/** Attributes that hold an address; DOMPurify removes them when the address could run code. */
const LINK_ATTRIBUTES = new Set([
  "href",
  "src",
  "xlink:href",
  "action",
  "formaction",
]);

/** Cleans HTML like `sanitizeHtml` and lists what was taken out, such as "script" or "onclick". */
export const sanitizeWithReport = (
  html: string,
): { html: string; removed: string[] } => {
  const clean = sanitizeHtml(html);
  const removed = new Set<string>();
  for (const item of DOMPurify.removed as {
    element?: Node;
    attribute?: Attr | null;
  }[]) {
    // A removed address means a javascript: or other unsafe link, which reads better than "href".
    if (item.attribute)
      removed.add(
        LINK_ATTRIBUTES.has(item.attribute.name)
          ? "unsafe link"
          : item.attribute.name,
      );
    else if (item.element && item.element.nodeType === 1)
      removed.add(item.element.nodeName.toLowerCase());
  }
  return { html: clean, removed: [...removed] };
};

/** Reads the visible text of some HTML, for counting words. */
export const htmlText = (html: string): string =>
  new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";
