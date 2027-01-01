import type { Check } from "@/components/tool/check-list";
import { formatCount } from "@/tools/data/_table/format";
import { utf8Bytes } from "@/tools/text/_kit/segment";

import { readUrlList, type UrlIssue } from "../_kit/urls";

/** Limits of one sitemap file, by the sitemaps.org protocol and Google. */
export const MOST_URLS = 50_000;
export const MOST_BYTES = 50 * 1024 * 1024;

export type SitemapEntry = { url: string; lastmod: string };

export type SitemapFile = { name: string; text: string };

/** A date, or a date with a time and its zone, as the protocol wants it. */
const W3C_DATE =
  /^(\d{4})(?:-(\d{2})(?:-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?)?)?$/;

/** Says whether a text is a real date in the form a sitemap allows. */
export const isSitemapDate = (text: string): boolean => {
  const match = W3C_DATE.exec(text);
  if (!match) return false;
  const [year, month = 1, day = 1, hour = 0, minute = 0, second = 0] = match
    .slice(1)
    .map((part) => (part === undefined ? undefined : Number(part)));
  const date = new Date(Date.UTC(year!, month - 1, day));
  return (
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    hour < 24 &&
    minute < 60 &&
    second < 60
  );
};

export type SitemapPlan = {
  entries: SitemapEntry[];
  issues: UrlIssue[];
  repeats: number;
  /** Hosts in the list, the most common first. */
  hosts: string[];
};

/** Reads a list of addresses, each with an optional date behind it, and drops repeats. */
export const planSitemap = (text: string, base = ""): SitemapPlan => {
  const { urls, issues } = readUrlList(text, base);
  const entries = new Map<string, SitemapEntry>();
  const hosts = new Map<string, number>();
  let repeats = 0;
  for (const { line, url, rest: columns } of urls) {
    // A table may have further columns, such as the priority, which Google ignores.
    const first = columns.split(/[,;\t]/, 1)[0].trim();
    const rest = isSitemapDate(first) ? first : columns;
    const isDate = isSitemapDate(rest);
    if (rest && !isDate)
      issues.push({
        line,
        message: `"${rest.slice(0, 40)}" isn't a date such as 2027-01-05, so it was left out.`,
      });
    if (entries.has(url)) {
      repeats += 1;
      continue;
    }
    entries.set(url, { url, lastmod: isDate ? rest : "" });
    const { origin } = new URL(url);
    hosts.set(origin, (hosts.get(origin) ?? 0) + 1);
  }
  return {
    entries: [...entries.values()],
    issues: issues.sort((a, b) => a.line - b.line),
    repeats,
    hosts: [...hosts].sort((a, b) => b[1] - a[1]).map(([host]) => host),
  };
};

/** Escapes the five characters that mean something in XML. */
const escapeXml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const NAMESPACE = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
const HEAD = '<?xml version="1.0" encoding="UTF-8"?>';

/** Writes one entry of a sitemap or of an index. */
const writeEntry = (tag: "url" | "sitemap", { url, lastmod }: SitemapEntry) =>
  `  <${tag}>\n    <loc>${escapeXml(url)}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}  </${tag}>\n`;

/** Writes the sitemap. A list that is too long for one file becomes several, with an index that names them. */
export const writeSitemaps = (
  entries: readonly SitemapEntry[],
  { mostUrls = MOST_URLS, mostBytes = MOST_BYTES } = {},
): SitemapFile[] => {
  if (!entries.length) return [];
  const open = `${HEAD}\n<urlset ${NAMESPACE}>\n`;
  const close = "</urlset>\n";
  const frame = utf8Bytes(open + close);
  const parts: string[][] = [[]];
  let bytes = frame;
  for (const entry of entries) {
    const text = writeEntry("url", entry);
    // Addresses are percent-encoded, so every character is one byte.
    if (
      parts.at(-1)!.length &&
      (parts.at(-1)!.length >= mostUrls || bytes + text.length > mostBytes)
    ) {
      parts.push([]);
      bytes = frame;
    }
    parts.at(-1)!.push(text);
    bytes += text.length;
  }
  const texts = parts.map((part) => open + part.join("") + close);
  if (texts.length === 1) return [{ name: "sitemap.xml", text: texts[0] }];
  const { origin } = new URL(entries[0].url);
  const files = texts.map((text, index) => ({
    name: `sitemap-${index + 1}.xml`,
    text,
  }));
  return [
    {
      name: "sitemap.xml",
      text: `${HEAD}\n<sitemapindex ${NAMESPACE}>\n${files
        .map(({ name }) =>
          writeEntry("sitemap", { url: `${origin}/${name}`, lastmod: "" }),
        )
        .join("")}</sitemapindex>\n`,
    },
    ...files,
  ];
};

export type FoundEntry = {
  url: string;
  lastmod: string;
  hasHints: boolean;
};

export type FoundSitemap = {
  kind: "urls" | "index";
  entries: FoundEntry[];
  bytes: number;
  namespace: boolean;
};

/** Reads an XML sitemap, or says why it can't be read. Browser only. */
export const readSitemap = (
  text: string,
): { sitemap?: FoundSitemap; error?: string } => {
  const source = text.trim();
  if (/^<!doctype html|^<html/i.test(source))
    return {
      error:
        "This is a web page, not a sitemap. Some sites show a styled version, so open the source with Ctrl+U and copy that.",
    };
  const page = new DOMParser().parseFromString(source, "application/xml");
  if (page.querySelector("parsererror"))
    return {
      error:
        "This isn't valid XML. A common cause is an & in an address that should be &amp;.",
    };
  const root = page.documentElement;
  if (root.localName !== "urlset" && root.localName !== "sitemapindex")
    return {
      error: `The first tag is <${root.localName}>. A sitemap starts with <urlset> or <sitemapindex>.`,
    };
  const isIndex = root.localName === "sitemapindex";
  const entries = [...root.children]
    .filter((child) => child.localName === (isIndex ? "sitemap" : "url"))
    .map((entry) => {
      /** Reads the text of a tag in this entry. */
      const read = (name: string) =>
        [...entry.children]
          .find((child) => child.localName === name)
          ?.textContent?.trim() ?? "";
      return {
        url: read("loc"),
        lastmod: read("lastmod"),
        hasHints: Boolean(read("priority") || read("changefreq")),
      };
    });
  return {
    sitemap: {
      kind: isIndex ? "index" : "urls",
      entries,
      bytes: utf8Bytes(source),
      namespace:
        root.namespaceURI === "http://www.sitemaps.org/schemas/sitemap/0.9",
    },
  };
};

/** Quotes the first address with a problem and counts the others. */
const example = (entries: readonly FoundEntry[]): string =>
  `${entries[0].url || "a blank one"}${entries.length > 1 ? ` and ${formatCount(entries.length - 1)} more` : ""}`;

/** Checks a sitemap against the protocol and Google's advice. */
export const checkSitemap = ({
  kind,
  entries,
  bytes,
  namespace,
}: FoundSitemap): Check[] => {
  const checks: Check[] = [];
  /** Adds a line to the list. */
  const add = (level: Check["level"], text: string) =>
    checks.push({ level, text });
  /** Adds a line about the entries that match, if there are any. */
  const addFor = (
    level: Check["level"],
    test: (entry: FoundEntry) => boolean,
    text: string,
  ) => {
    const found = entries.filter(test);
    if (found.length) add(level, `${text}: ${example(found)}.`);
  };

  if (!entries.length) add("missing", "There are no addresses in it.");
  if (!namespace)
    add(
      "missing",
      'The first tag needs xmlns="http://www.sitemaps.org/schemas/sitemap/0.9".',
    );
  if (entries.length > MOST_URLS)
    add(
      "missing",
      `It has ${formatCount(entries.length)} addresses. One file may hold 50,000.`,
    );
  if (bytes > MOST_BYTES)
    add("missing", "It is larger than 50 MB. Split it into several files.");
  const isAddress = (url: string) => /^https?:\/\/[^\s/]+\S*$/i.test(url);
  addFor(
    "missing",
    ({ url }) => !isAddress(url),
    "Every address has to be complete, with https:// and the domain",
  );
  const hosts = new Map<string, number>();
  const seen = new Set<string>();
  const repeated: FoundEntry[] = [];
  for (const entry of entries.filter(({ url }) => isAddress(url))) {
    if (seen.has(entry.url)) repeated.push(entry);
    seen.add(entry.url);
    const host = /^https?:\/\/[^/?#]+/i.exec(entry.url)![0].toLowerCase();
    hosts.set(host, (hosts.get(host) ?? 0) + 1);
  }
  if (hosts.size > 1)
    add(
      "missing",
      `The addresses belong to ${hosts.size} sites: ${[...hosts.keys()].slice(0, 4).join(", ")}. Keep one site per file, and mind http, https and www.`,
    );
  if (repeated.length)
    add("advice", `Some addresses are listed twice: ${example(repeated)}.`);
  addFor(
    "advice",
    ({ url }) => /^http:/i.test(url),
    "These use http instead of https",
  );
  addFor(
    "advice",
    ({ url }) => url.includes("#"),
    "What follows a # is ignored, so these point to parts of a page",
  );
  addFor(
    "missing",
    ({ lastmod }) => Boolean(lastmod) && !isSitemapDate(lastmod),
    "The date of these can't be read. Write 2027-01-05, or add a time with its zone",
  );
  const dates = new Set(entries.map(({ lastmod }) => lastmod).filter(Boolean));
  if (entries.length > 9 && dates.size === 1 && entries.every((e) => e.lastmod))
    add(
      "advice",
      "Every page has the same date. Google uses dates only if they prove right, so give the day each page really changed, or none.",
    );
  if (entries.some(({ hasHints }) => hasHints))
    add(
      "advice",
      "Google ignores priority and changefreq. They do no harm, but you can leave them out.",
    );
  if (!checks.some(({ level }) => level === "missing"))
    checks.unshift({
      level: "good",
      text: `Valid ${kind === "index" ? "sitemap index" : "sitemap"} with ${formatCount(entries.length)} ${entries.length === 1 ? "address" : "addresses"}.`,
    });
  return checks;
};
