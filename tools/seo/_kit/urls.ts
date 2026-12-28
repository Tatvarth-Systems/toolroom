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

/** Reads a list with one address per line. Anything after a comma, tab or space is kept as the rest of the line. */
export const readUrlList = (text: string, base = ""): UrlList => {
  const urls: ListedUrl[] = [];
  const issues: UrlIssue[] = [];
  splitLines(text).forEach((raw, index) => {
    const line = raw.trim();
    if (!line) return;
    const [, first, rest] =
      /^"?([^\s"]+?)"?(?:\s*[,;\t]\s*|\s+|$)(.*)$/.exec(line) ?? [];
    const url = first && readUrl(first, base);
    if (!url) {
      // A first line such as "url,lastmod" is a header, not a mistake.
      if (index > 0 || !/^"?(?:url|address|loc|page|link)s?\b/i.test(line))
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
