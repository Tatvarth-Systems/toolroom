import { splitLines } from "@/tools/text/_kit/lines";

export type ListedUrl = {
  line: number;
  /** The complete address, encoded the way browsers send it. */
  url: string;
  /** Whatever stood after the address on its line, such as a date. */
  rest: string;
};

export type UrlIssue = { line: number; message: string };

export type UrlList = { urls: ListedUrl[]; issues: UrlIssue[] };

/** First line of a table, which names its columns. */
const HEADER = /^\s*"?(?:url|address|loc|page|link)s?\b/i;

/** Reads one address, adding https:// when only the scheme is missing; undefined when it isn't a web address. */
export const readUrl = (text: string, base = ""): URL | undefined => {
  const value = text.trim();
  if (!value || /\s/.test(value)) return undefined;
  const hasScheme =
    /^[a-z][a-z0-9+.-]*:/i.test(value) && !/^[^/]*\.[^/]*:\d/.test(value);
  const full =
    hasScheme || (base && /^[/?]/.test(value))
      ? value
      : /^[^/\s?#]+\.[^/\s?#.]+/.test(value)
        ? `https://${value}`
        : undefined;
  if (full === undefined) return undefined;
  try {
    const url = new URL(full, base || undefined);
    return /^https?:$/.test(url.protocol) && url.hostname ? url : undefined;
  } catch {
    return undefined;
  }
};

/** What can only be a new column: a date, a quoted cell, another address, or the priority of a sitemap. */
const COLUMN = String.raw`(?:\d{4}-\d\d|"|https?:\/\/|(?:0\.\d|1\.0)$)`;

/** Divides a line into the address and what follows it. A comma may also be a part of the address. */
const splitLine = (line: string, isTable: boolean): [string, string] => {
  const quoted = /^"([^"]+)"[\s,;]*(.*)$/.exec(line);
  if (quoted) return [quoted[1], quoted[2]];
  const atComma = /^([^\s,;]+)\s*[,;]\s*(.*)$/.exec(line);
  if (isTable && atComma) return [atComma[1], atComma[2]];
  const atColumn = new RegExp(
    `^(\\S+?)(?:\\s*[,;]\\s*|\\s+)(${COLUMN}.*)$`,
    "i",
  ).exec(line);
  if (atColumn) return [atColumn[1], atColumn[2]];
  const [, first, rest] = /^(\S+?)[,;]?(?:\s+(.*))?$/.exec(line) ?? ["", line];
  // Words behind a comma, as in "address,Name of the page", are a title.
  return rest && atComma && /[,;]/.test(first)
    ? [atComma[1], atComma[2]]
    : [first, rest ?? ""];
};

/** Reads a list with one address per line. Anything after a comma, tab or space is kept as the rest of the line. */
export const readUrlList = (text: string, base = ""): UrlList => {
  const urls: ListedUrl[] = [];
  const issues: UrlIssue[] = [];
  const lines = splitLines(text);
  const isTable = HEADER.test(lines[0] ?? "") && /[,;]/.test(lines[0]);
  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line) return;
    const [first, rest] = splitLine(line, isTable);
    const url = first && readUrl(first, base);
    if (!url) {
      // A first line such as "url,lastmod" is a header, not a mistake.
      if (index > 0 || !HEADER.test(line))
        issues.push({
          line: index + 1,
          message: `"${line.slice(0, 80)}" isn't a web address.`,
        });
      return;
    }
    // Search engines ignore what follows the #, because it is a place on the same page.
    url.hash = "";
    urls.push({ line: index + 1, url: url.href, rest: rest.trim() });
  });
  return { urls, issues };
};
