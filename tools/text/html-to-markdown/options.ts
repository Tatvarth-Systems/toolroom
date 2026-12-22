/** Settings for HTML to Markdown, kept apart from the converter so the page can load without it. */

export type MarkdownStyle = {
  headings: "atx" | "setext";
  bullet: "-" | "*" | "+";
  codeBlocks: "fenced" | "indented";
  emphasis: "_" | "*";
  strong: "**" | "__";
  links: "inlined" | "referenced";
  /** Write tables as Markdown tables; otherwise they are kept as HTML. */
  tables: boolean;
  images: boolean;
};

export const DEFAULT_MARKDOWN_STYLE: MarkdownStyle = {
  headings: "atx",
  bullet: "-",
  codeBlocks: "fenced",
  emphasis: "_",
  strong: "**",
  links: "inlined",
  tables: true,
  images: true,
};
