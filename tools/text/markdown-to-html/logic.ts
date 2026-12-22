/** Markdown to HTML for the converter page. It pulls in marked and DOMPurify, so load it in the browser only. */
import {
  renderMarkdown,
  sanitizeHtml,
  sanitizeWithReport,
} from "../_kit/markdown";
import { firstHeading, htmlDocument } from "../_kit/markdown-text";
import { PREVIEW_ID_PREFIX, type HtmlOptions } from "./options";

export type HtmlResult = {
  /** The HTML to copy or download. */
  html: string;
  /** Cleaned HTML for showing on the page. */
  preview: string;
  /** Unsafe elements and attributes found in the Markdown, such as "script" or "onclick". */
  unsafe: string[];
};

/** Converts Markdown to HTML, cleaned or not, as a fragment or a full page, plus a safe preview. */
export const markdownToHtml = (
  markdown: string,
  options: HtmlOptions,
): HtmlResult => {
  if (!markdown.trim()) return { html: "", preview: "", unsafe: [] };
  const raw = renderMarkdown(markdown, options);
  const checked = sanitizeWithReport(raw);
  const body = options.sanitize ? checked.html : raw;
  return {
    html: options.fullPage ? htmlDocument(body, firstHeading(markdown)) : body,
    preview: sanitizeHtml(
      renderMarkdown(markdown, { ...options, idPrefix: PREVIEW_ID_PREFIX }),
    ),
    unsafe: checked.removed,
  };
};
