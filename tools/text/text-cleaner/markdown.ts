/** Removes Markdown formatting symbols, keeping the words they wrapped, and counts what it changed. */

type Rule = [pattern: RegExp, replacement: string];

const RULES: readonly Rule[] = [
  // Code fences and horizontal rules are whole lines of symbols.
  [/^[ \t]*(?:```|~~~)[^\n]*$\n?/gm, ""],
  [/^[ \t]*(?:[-*_][ \t]*){3,}$\n?/gm, ""],
  [/^[ \t]{0,3}#{1,6}[ \t]+/gm, ""],
  [/^[ \t]*>[ \t]?/gm, ""],
  // Images before links, since an image is a link with "!" in front.
  [/!\[([^\]]*)\]\((?:[^()]|\([^()]*\))*\)/g, "$1"],
  [/\[([^\]]+)\]\((?:[^()]|\([^()]*\))*\)/g, "$1"],
  [/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, "$2"],
  [/~~(?=\S)([\s\S]*?\S)~~/g, "$1"],
  [/(?<![\w*])\*(?=[^\s*])([^*\n]*?[^\s*])\*(?![\w*])/g, "$1"],
  [/(?<![\w_])_(?=[^\s_])([^_\n]*?[^\s_])_(?![\w_])/g, "$1"],
  [/`([^`\n]+)`/g, "$1"],
  // Bullets written with * or + become a plain dash.
  [/^([ \t]*)[*+][ \t]+/gm, "$1- "],
];

/** Strips Markdown such as **bold**, # headings, [links](url) and `code`, returning the text and the number of changes. */
export const stripMarkdown = (
  text: string,
): { text: string; count: number } => {
  let count = 0;
  let result = text;
  for (const [pattern, replacement] of RULES) {
    result = result.replace(pattern, (...args) => {
      count++;
      const groups = args.slice(1, -2) as (string | undefined)[];
      return replacement.replace(
        /\$(\d)/g,
        (_, n: string) => groups[Number(n) - 1] ?? "",
      );
    });
  }
  return { text: result, count };
};
