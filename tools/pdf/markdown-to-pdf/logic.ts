import type { PaperName } from "../_kit/paper";

export type PrintSettings = {
  paper: PaperName;
  isLandscape: boolean;
  margin: "narrow" | "normal" | "wide";
  font: "sans" | "serif" | "mono";
  size: "small" | "normal" | "large";
  hasPageNumbers: boolean;
  /** Starts a new page before every main heading, except at the top. */
  hasChapters: boolean;
};

/** What stands for a page break after `markBreaks`. */
const BREAK = '<div class="page-break"></div>';

/** Ways to ask for a new page that Markdown editors use, alone on a line. */
const BREAK_LINE =
  /^ {0,3}(?:<!--\s*page-?break\s*-->|\\(?:pagebreak|newpage)|<div\s+style\s*=\s*"(?:\s*(?:page-)?break-(?:after|before):\s*(?:always|page)\s*;?)+\s*"\s*>\s*<\/div>)\s*$/i;

/** Takes notes for site generators off the top, and reads the title from them. */
export const splitFrontMatter = (
  markdown: string,
): { body: string; title?: string } => {
  const match =
    /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(markdown);
  // Text between two lines isn't front matter unless it starts with a key.
  if (!match || !/^[\w-]+[ \t]*:/.test(match[1])) return { body: markdown };
  const title = /^title[ \t]*:[ \t]*(.+?)[ \t]*$/m
    .exec(match[1])?.[1]
    .replace(/^(["'])(.*)\1$/, "$2");
  return { body: markdown.slice(match[0].length), ...(title && { title }) };
};

/** Turns requests for a new page into elements, except in code blocks. */
export const markBreaks = (markdown: string): string => {
  let fence = "";
  return markdown
    .split(/\r?\n/)
    .map((line) => {
      const mark = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
      if (fence) {
        if (mark?.[1].startsWith(fence) && !mark[2].trim()) fence = "";
        return line;
      }
      if (mark) {
        fence = mark[1];
        return line;
      }
      return BREAK_LINE.test(line) ? `\n${BREAK}\n` : line;
    })
    .join("\n");
};

/** Gives the name of a picture file without its folder, in the form used for comparing. */
export const pictureKey = (address: string): string => {
  const path = address.replace(/[?#].*$/, "").replace(/^.*[\\/]/, "");
  try {
    return decodeURIComponent(path).toLowerCase();
  } catch {
    return path.toLowerCase();
  }
};
