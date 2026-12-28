import type { ListedUrl } from "../_kit/urls";

export type Trust = "same" | "strong" | "check" | "none";

export type Suggestion = {
  /** Address on the new site. */
  url: string;
  trust: Trust;
  /** Why this page was chosen, in plain words. */
  reason: string;
};

export type Match = {
  from: string;
  /** Best page first. */
  suggestions: Suggestion[];
  /** The address stays exactly the same, so nothing has to be done. */
  isUnchanged: boolean;
};

/** Words that stand in many addresses and say nothing about the page. */
const FILLER = new Set(
  "www com index html htm php asp aspx jsp page pages category categories product products collections blog post posts node item the and for with from our your www2 en in of to a".split(
    " ",
  ),
);

const EXTENSION = /\.(?:html?|php\d?|aspx?|jsp)$/i;

/** Path in a form where slashes at the end, endings such as .html and capitals make no difference. */
const plainPath = (url: string): string => {
  const { pathname, searchParams } = new URL(url);
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // A path with broken escapes is compared as it stands.
  }
  const query = [...searchParams]
    .filter(([key]) => !/^(?:utm_|gclid$|fbclid$)/i.test(key))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return (
    (path
      .toLowerCase()
      .replace(/\/+$/, "")
      .replace(/(?:^|\/)(?:index|default|home)\.\w+$/, "")
      .replace(EXTENSION, "") || "/") + (query && `?${query}`)
  );
};

/** Last part of a path without its ending. */
const slugOf = (path: string): string =>
  path.replace(/\?.*$/, "").split("/").at(-1) ?? "";

/** Makes "shirts" and "shirt" the same word. */
const stem = (word: string): string =>
  word.length > 3 ? word.replace(/ies$/, "y").replace(/(?<!s)s$/, "") : word;

/** Words of an address, and of the title behind it if there is one. */
const wordsOf = (path: string, title: string): Set<string> =>
  new Set(
    `${path} ${title.toLowerCase()}`
      .split(/[^\p{L}\p{N}\p{M}]+/u)
      .map(stem)
      .filter((word) => word.length > 1 && !FILLER.has(word)),
  );

type Page = { url: string; path: string; slug: string; words: Set<string> };

/** Prepares pages for comparing, once for each address. */
const readPages = (list: readonly ListedUrl[]): Page[] => {
  const seen = new Set<string>();
  return list.flatMap(({ url, rest }) => {
    if (seen.has(url)) return [];
    seen.add(url);
    const path = plainPath(url);
    return [
      {
        url,
        path,
        slug: slugOf(path),
        words: wordsOf(path, rest.replace(/^"|"$/g, "")),
      },
    ];
  });
};

/** Groups pages by one of their features. */
const groupBy = (pages: readonly Page[], key: "path" | "slug") => {
  const groups = new Map<string, Page[]>();
  for (const page of pages) {
    const group = groups.get(page[key]);
    if (group) group.push(page);
    else groups.set(page[key], [page]);
  }
  return groups;
};

const STRONG = 0.75;
const WEAK = 0.4;
const MOST_SUGGESTIONS = 5;

/** Finds the page on the new site that fits each old address best. */
export const mapPages = (
  oldList: readonly ListedUrl[],
  newList: readonly ListedUrl[],
): Match[] => {
  const oldPages = readPages(oldList);
  const newPages = readPages(newList);
  const byPath = groupBy(newPages, "path");
  const bySlug = groupBy(newPages, "slug");
  const newUrls = new Set(newPages.map(({ url }) => url));
  const byWord = new Map<string, Page[]>();
  for (const page of newPages)
    for (const word of page.words)
      byWord.set(word, [...(byWord.get(word) ?? []), page]);
  /** A rare word says more than one that stands in every address. */
  const weight = (word: string): number =>
    Math.log(1 + newPages.length / (byWord.get(word)?.length ?? 0.5));
  /** Weight of all words of a page. */
  const total = (words: ReadonlySet<string>): number =>
    [...words].reduce((sum, word) => sum + weight(word), 0);
  const totals = new Map(newPages.map((page) => [page, total(page.words)]));

  return oldPages.map((page) => {
    if (newUrls.has(page.url))
      return { from: page.url, suggestions: [], isUnchanged: true };
    const found = new Map<string, Suggestion>();
    /** Adds a page unless a better reason already named it. */
    const add = (url: string, trust: Trust, reason: string) => {
      if (!found.has(url)) found.set(url, { url, trust, reason });
    };
    for (const { url } of byPath.get(page.path) ?? [])
      add(url, "same", "Only the domain or the ending differs");
    const twins = /[a-z\p{L}]/u.test(page.slug)
      ? (bySlug.get(page.slug) ?? [])
      : [];
    for (const { url } of twins)
      add(
        url,
        twins.length === 1 ? "strong" : "check",
        "Same last part of the address",
      );

    const shared = new Map<Page, string[]>();
    for (const word of page.words) {
      const holders = byWord.get(word) ?? [];
      // A word on a large share of all pages would compare everything with everything.
      if (holders.length > 200 && holders.length > newPages.length / 4)
        continue;
      for (const holder of holders)
        shared.set(holder, [...(shared.get(holder) ?? []), word]);
    }
    const own = total(page.words);
    [...shared]
      .map(([other, words]) => ({
        other,
        words,
        score:
          (2 * words.reduce((sum, word) => sum + weight(word), 0)) /
          (own + (totals.get(other) ?? 0)),
      }))
      .filter(({ score }) => score >= WEAK)
      .sort((a, b) => b.score - a.score)
      .slice(0, MOST_SUGGESTIONS)
      .forEach(({ other, words, score }) =>
        add(
          other.url,
          score >= STRONG ? "strong" : "check",
          `Shares ${words
            .slice(0, 4)
            .map((word) => `“${word}”`)
            .join(", ")}`,
        ),
      );
    return {
      from: page.url,
      suggestions: [...found.values()].slice(0, MOST_SUGGESTIONS),
      isUnchanged: false,
    };
  });
};

export type Row = {
  from: string;
  to: string;
  trust: Trust;
  reason: string;
  suggestions: Suggestion[];
};

/** Joins the suggestions with what the visitor typed. An empty entry means: no redirect for this page. */
export const fillRows = (
  matches: readonly Match[],
  edits: Readonly<Record<string, string>>,
): Row[] =>
  matches
    .filter(({ isUnchanged }) => !isUnchanged)
    .map(({ from, suggestions }) => {
      const edit = edits[from];
      const best = suggestions[0];
      if (edit !== undefined && edit !== best?.url)
        return {
          from,
          to: edit,
          trust: edit.trim() ? "strong" : "none",
          reason: edit.trim() ? "Your choice" : "No page chosen",
          suggestions,
        };
      return {
        from,
        to: best?.url ?? "",
        trust: best?.trust ?? "none",
        reason: best?.reason ?? "Nothing similar on the new site",
        suggestions,
      };
    });

/** New pages that no old page leads to, which may be new content or a missed match. */
export const findUnused = (
  newList: readonly ListedUrl[],
  matches: readonly Match[],
  rows: readonly Row[],
): string[] => {
  const used = new Set([
    ...rows.map(({ to }) => to),
    ...matches.filter(({ isUnchanged }) => isUnchanged).map(({ from }) => from),
  ]);
  return [...new Set(newList.map(({ url }) => url))].filter(
    (url) => !used.has(url),
  );
};
