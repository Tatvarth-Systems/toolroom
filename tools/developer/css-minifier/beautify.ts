import beautify from "js-beautify";

import { indentText, type Indent } from "../_kit/indent";

/** Lays CSS out with one declaration per line. */
export const beautifyCss = (css: string, indent: Indent): string =>
  beautify.css(css, {
    indent_size: indentText(indent).length,
    indent_with_tabs: indent === "tab",
    newline_between_rules: true,
    space_around_combinator: true,
    end_with_newline: true,
  });
