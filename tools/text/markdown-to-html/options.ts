/** Settings for the Markdown to HTML converter, kept apart from the converter so the page can load without it. */
import type { MarkdownOptions } from "../_kit/markdown";

export type HtmlOptions = Omit<MarkdownOptions, "idPrefix"> & {
  /** Remove scripts, event handlers and other unsafe HTML written into the Markdown. */
  sanitize: boolean;
  /** Wrap the result in a complete page with a title and styles. */
  fullPage: boolean;
};

export const DEFAULT_HTML_OPTIONS: HtmlOptions = {
  breaks: false,
  headingIds: true,
  sanitize: true,
  fullPage: false,
};

/** Prefix for heading IDs in the preview, so they can't clash with the page around it. */
export const PREVIEW_ID_PREFIX = "md-preview-";
