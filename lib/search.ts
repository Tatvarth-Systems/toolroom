/** Fields the tool search looks at; SearchEntry from the catalog satisfies it. */
export type Searchable = {
  name: string;
  tagline: string;
  categoryName: string;
  keywords: readonly string[];
};

/** Lower-cases text and strips accents so "Résumé" matches "resume". */
export const normalize = (text: string): string =>
  text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

/** Splits a query into normalized search tokens. */
export const tokenize = (query: string): string[] =>
  normalize(query).split(/\s+/).filter(Boolean);

/** Returns whether any word in the text starts with the token. */
const hasWordStartingWith = (text: string, token: string): boolean =>
  text.split(/[\s-]+/).some((word) => word.startsWith(token));

/** Scores how well one token matches an entry; 0 means no match. */
const scoreToken = (entry: Searchable, token: string): number => {
  const name = normalize(entry.name);
  const keywords = entry.keywords.map(normalize);
  if (name.startsWith(token)) return 100;
  if (hasWordStartingWith(name, token)) return 80;
  if (name.includes(token)) return 60;
  if (keywords.some((keyword) => hasWordStartingWith(keyword, token)))
    return 40;
  if (keywords.some((keyword) => keyword.includes(token))) return 30;
  if (normalize(`${entry.tagline} ${entry.categoryName}`).includes(token)) {
    return 10;
  }
  return 0;
};

/** Scores an entry against every token; every token must match somewhere or the score is 0. */
export const scoreEntry = (entry: Searchable, tokens: readonly string[]) => {
  let total = 0;
  for (const token of tokens) {
    const score = scoreToken(entry, token);
    if (score === 0) return 0;
    total += score;
  }
  return total;
};

/** Returns entries matching the query, best first (ties by name); an empty query returns everything. */
export const searchTools = <T extends Searchable>(
  entries: readonly T[],
  query: string,
  limit = Number.POSITIVE_INFINITY,
): T[] => {
  const tokens = tokenize(query);
  if (tokens.length === 0) return entries.slice(0, limit);
  return entries
    .map((entry) => ({ entry, score: scoreEntry(entry, tokens) }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name),
    )
    .slice(0, limit)
    .map(({ entry }) => entry);
};
