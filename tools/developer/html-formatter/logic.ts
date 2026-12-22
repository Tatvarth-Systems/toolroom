import beautify from "js-beautify";

import { indentText, type Indent } from "../_kit/indent";

export type HtmlOptions = {
  indent: Indent;
  /** Longest line before text and attributes wrap; 0 never wraps. */
  lineLength: number;
  attributes: "auto" | "force" | "preserve";
  /** Indents the contents of head and body one level deeper than html. */
  indentPage: boolean;
  /** Keeps single blank lines that separate parts of the page. */
  keepBlankLines: boolean;
};

/** Formats HTML together with the CSS and JavaScript inside it. */
export const formatHtml = (text: string, options: HtmlOptions): string =>
  // The library's own end_with_newline option also adds blank lines to style and script blocks.
  `${beautify.html(text, {
    indent_size: indentText(options.indent).length,
    indent_with_tabs: options.indent === "tab",
    wrap_line_length: options.lineLength,
    wrap_attributes: options.attributes,
    indent_inner_html: options.indentPage,
    preserve_newlines: options.keepBlankLines,
    max_preserve_newlines: 2,
    extra_liners: [],
  })}\n`;
