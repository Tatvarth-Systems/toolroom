import type { Check } from "@/components/tool/check-list";
import { parseCsv } from "@/tools/data/_table/csv";
import { splitLines } from "@/tools/text/_kit/lines";

import { readUrl, type UrlIssue } from "./urls";

/** Stands in for the visitor's own site while they haven't named it. ".invalid" never belongs to anybody. */
export const NO_SITE = "https://your-site.invalid";

export const CODES = [301, 302, 307, 308] as const;

export type Code = (typeof CODES)[number];

export type Redirect = {
  line: number;
  from: URL;
  to: URL;
  /** Set only when the line names its own status code. */
  code?: Code;
};

const WORD_CODES: Record<string, Code> = {
  permanent: 301,
  redirectpermanent: 301,
  temp: 302,
  redirecttemp: 302,
};

/** Reads a status code written as a number or as Apache's word for it. */
const readCode = (text = ""): Code | undefined =>
  WORD_CODES[text.toLowerCase()] ??
  CODES.find((code) => String(code) === text.replace(/!$/, ""));

/** Splits a line into its cells, however the two addresses are kept apart. */
const cellsOf = (line: string): string[] => {
  if (/^Redirect(?:Permanent|Temp)?\s/i.test(line)) {
    const [word, ...rest] = [...line.matchAll(/"([^"]*)"|(\S+)/g)].map(
      ([, quoted, plain]) => quoted ?? plain,
    );
    const code = readCode(rest[0]) ?? readCode(word) ?? 302;
    const [from = "", to = ""] = readCode(rest[0]) ? rest.slice(1) : rest;
    return [from, to, String(code)];
  }
  if (line.includes("\t")) return line.split(/\t+/);
  if (/\s(?:->|=>)\s|→/.test(line)) return line.split(/\s*(?:->|=>|→)\s*/);
  if (line.includes('"')) return parseCsv(line).rows[0] ?? [];
  const spaced = /^(\S*[^\s,;])\s+([^\s,;]\S*)(?:\s+(\S+))?$/.exec(line);
  if (spaced) return spaced.slice(1).map((cell) => cell ?? "");
  return line.split(/\s*[,;]\s*/);
};

/** Reads one address or path of a redirect. A bare file name such as old.html is a path, not a domain. */
const readPlace = (cell: string, base: string): URL | undefined => {
  const text = cell.trim().replace(/\s/g, "%20");
  const isFile = /^[^/.\s:]+(?:\/[^/\s]+)*\.(?:html?|php|aspx?|jsp)(?:[?#]|$)/i;
  return readUrl(isFile.test(text) ? `/${text}` : text, base);
};

/** Reads a list of redirects: the old address, the new one and, if wanted, a status code on each line. */
export const readRedirects = (
  text: string,
  site = "",
): { redirects: Redirect[]; issues: UrlIssue[] } => {
  const redirects: Redirect[] = [];
  const issues: UrlIssue[] = [];
  splitLines(text).forEach((raw, index) => {
    const content = raw.trim();
    if (!content || content.startsWith("#")) return;
    const line = index + 1;
    const [first = "", second = "", third = ""] = cellsOf(content);
    const from = readPlace(first, site || NO_SITE);
    const to = from && readPlace(second, from.origin);
    if (from && to) {
      from.hash = "";
      redirects.push({ line, from, to, code: readCode(third.trim()) });
      return;
    }
    if (line === 1 && /^"?(?:old|from|source|redirect|url)\b/i.test(content))
      return;
    issues.push({
      line,
      message: !second.trim()
        ? "The new address is missing."
        : `"${(from ? second : first).slice(0, 60)}" isn't an address. Start paths with /, such as /about.`,
    });
  });
  return { redirects, issues };
};

/** Name of a place that is the same with and without a slash at the end, and with http and https. */
const placeOf = ({ host, pathname, search }: URL): string =>
  host + (pathname.replace(/\/+$/, "") || "/") + search;

/** Says whether two addresses differ only in the slash at the end. */
export const isSlashOnly = ({ from, to }: Redirect): boolean =>
  placeOf(from) === placeOf(to) && from.pathname !== to.pathname;

/** Shows an address the way the visitor wrote it, without the stand-in for their site. */
export const showUrl = (url: URL): string =>
  url.origin === NO_SITE ? url.pathname + url.search + url.hash : url.href;

/** Names the first few of a list. */
const some = (redirects: readonly Redirect[]): string =>
  redirects
    .slice(0, 3)
    .map(({ from }) => showUrl(from))
    .join(", ") + (redirects.length > 3 ? " and others" : "");

export type RedirectReview = {
  /** Redirects that work, each leading straight to its last stop. */
  ready: Redirect[];
  checks: Check[];
};

/** Removes redirects that can't work, shortens chains, and says what it did. */
export const reviewRedirects = (
  redirects: readonly Redirect[],
): RedirectReview => {
  const first = new Map<string, Redirect>();
  const clashes: Redirect[] = [];
  const pointless: Redirect[] = [];
  const schemeOnly: Redirect[] = [];
  let repeats = 0;
  for (const redirect of redirects) {
    const { from, to } = redirect;
    const place = placeOf(from);
    const known = first.get(place);
    if (known) {
      if (known.to.href === to.href) repeats += 1;
      else clashes.push(redirect);
    } else if (from.href === to.href) pointless.push(redirect);
    else if (place === placeOf(to) && from.pathname === to.pathname)
      schemeOnly.push(redirect);
    else first.set(place, redirect);
  }

  const ready: Redirect[] = [];
  const chains: Redirect[] = [];
  const loops: Redirect[] = [];
  for (const redirect of first.values()) {
    if (isSlashOnly(redirect)) {
      ready.push(redirect);
      continue;
    }
    const seen = new Set([placeOf(redirect.from)]);
    let { to } = redirect;
    let isLoop = false;
    for (;;) {
      const place = placeOf(to);
      if (seen.has(place)) {
        isLoop = true;
        break;
      }
      const next = first.get(place);
      if (!next) break;
      seen.add(place);
      to = next.to;
      if (isSlashOnly(next)) break;
    }
    if (isLoop) loops.push(redirect);
    else {
      if (to !== redirect.to) chains.push(redirect);
      ready.push({ ...redirect, to });
    }
  }

  const toHome = ready.filter(
    ({ from, to }) =>
      to.pathname === "/" &&
      !to.search &&
      (from.pathname !== "/" || from.search),
  );
  const checks: Check[] = [];
  /** Adds a finding when it applies. */
  const add = (isTrue: unknown, level: Check["level"], text: string) => {
    if (isTrue) checks.push({ level, text });
  };
  add(
    loops.length,
    "missing",
    `Going round in circles, so left out: ${some(loops)}.`,
  );
  add(
    clashes.length,
    "missing",
    `Listed twice with different targets, so only the first counts: ${some(clashes)}.`,
  );
  add(
    pointless.length,
    "advice",
    `Old and new address are the same, so left out: ${some(pointless)}.`,
  );
  add(
    schemeOnly.length,
    "advice",
    `Only http and https differ, so left out: ${some(schemeOnly)}. Use Whole site for that.`,
  );
  add(
    chains.length,
    "good",
    `Shortened to lead straight to the last page: ${some(chains)}.`,
  );
  add(
    toHome.length >= 3,
    "advice",
    `${toHome.length} old pages lead to the home page. Google may treat that as "page not found", so pick a fitting page where there is one.`,
  );
  add(
    repeats,
    "advice",
    `${repeats} repeated ${repeats === 1 ? "line" : "lines"} left out.`,
  );
  add(
    ready.length && !loops.length && !clashes.length,
    "good",
    "No loops and no contradictions.",
  );
  return { ready, checks };
};
