import type { Check } from "@/components/tool/check-list";
import { formatCount } from "@/tools/data/_table/format";
import { extractWords, STOP_WORDS } from "@/tools/text/_kit/segment";

import type { PageFacts, PageLink } from "../_kit/page";

export type LinkSummary = {
  inside: number;
  outside: number;
  nofollow: number;
  /** Links without any words, label or picture text. */
  unnamed: PageLink[];
  /** Links whose words say nothing about where they lead. */
  vague: PageLink[];
};

export type Section = { title: string; checks: Check[] };

export type Report = {
  sections: Section[];
  words: number;
  links: LinkSummary;
  /** The words used most, without fillers such as "the". */
  topWords: { word: string; count: number }[];
};

const VAGUE =
  /^(?:click here|here|read more|more|learn more|this|link|know more|details|view more|see more)[.…!]*$/i;

/** Lowers case and joins white space, so phrases can be compared. */
const plain = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[\s\u00a0]+/g, " ")
    .trim();

/** Reads the host of the page from the typed address or its canonical link. */
const hostOf = (address: string): string => {
  try {
    return new URL(
      /^https?:/i.test(address) ? address : `https://${address}`,
    ).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/** Sorts links into those that stay on the site and those that leave it. */
export const sumLinks = (
  links: readonly PageLink[],
  host: string,
): LinkSummary => {
  const real = links.filter(
    ({ href }) =>
      href && !/^(?:#|javascript:|mailto:|tel:|sms:|data:)/i.test(href),
  );
  /** Says whether a link leads to another site. */
  const leaves = (href: string) =>
    /^(?:https?:)?\/\//i.test(href) &&
    (!host || hostOf(href.replace(/^\/\//, "https://")) !== host);
  return {
    inside: real.filter(({ href }) => !leaves(href)).length,
    outside: real.filter(({ href }) => leaves(href)).length,
    nofollow: real.filter(({ nofollow }) => nofollow).length,
    unnamed: real.filter(({ text }) => !text),
    vague: real.filter(({ text }) => VAGUE.test(text)),
  };
};

/** Counts the words that say something about the topic. */
export const countTopWords = (
  words: readonly string[],
  most = 12,
): Report["topWords"] => {
  const counts = new Map<string, number>();
  for (const raw of words) {
    const word = raw.toLowerCase();
    if (word.length < 3 || STOP_WORDS.has(word) || /^\d+$/.test(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts]
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, most)
    .map(([word, count]) => ({ word, count }));
};

/** Shortens a text for use inside a sentence. */
const short = (text: string, most = 60): string =>
  text.length > most ? `${text.slice(0, most).trimEnd()}…` : text;

/** Checks title, description and the tags that decide whether a page can be found. */
const checkTags = (page: PageFacts): Check[] => {
  const checks: Check[] = [];
  /** Adds a line to the list. */
  const add = (level: Check["level"], text: string) =>
    checks.push({ level, text });
  const blocked = page.robots.find((value) =>
    // In max-image-preview:none, the word is only the value of another rule.
    /(?:^|[\s,])(?:noindex|none)(?=[\s,]|$)/.test(
      value.replace(/:\s*[\w-]+/g, ""),
    ),
  );
  if (blocked)
    add(
      "missing",
      `The robots tag says "${blocked}", so search engines leave this page out.`,
    );
  if (!page.titles.some(Boolean)) add("missing", "The page has no title.");
  else if (page.titles.length > 1)
    add("missing", `The page has ${page.titles.length} titles. Keep one.`);
  else add("good", `Title: ${short(page.titles[0], 90)}`);
  if (!page.descriptions.some(Boolean))
    add("advice", "There is no meta description.");
  else if (page.descriptions.length > 1)
    add(
      "advice",
      `There are ${page.descriptions.length} meta descriptions. Keep one.`,
    );
  else add("good", `Description: ${short(page.descriptions[0], 160)}`);
  if (page.canonicals.length > 1)
    add(
      "missing",
      `There are ${page.canonicals.length} canonical links. Search engines may ignore all of them.`,
    );
  else if (!page.canonicals.length)
    add(
      "advice",
      "There is no canonical link. It tells search engines which address counts when a page can be reached in several ways.",
    );
  else if (!/^https?:\/\//i.test(page.canonicals[0]))
    add(
      "advice",
      `The canonical link "${short(page.canonicals[0])}" should be a full address with https://.`,
    );
  else add("good", `Canonical link: ${page.canonicals[0]}`);
  if (!page.lang)
    add(
      "advice",
      'The html tag doesn\'t name a language, such as lang="en". Screen readers and translators use it.',
    );
  if (!page.viewport)
    add(
      "missing",
      "There is no viewport tag, so phones show the page tiny, as on a computer.",
    );
  if (page.shareTags.length < 3)
    add(
      "advice",
      "Tags for link previews (og:title, og:description, og:image) are missing or incomplete.",
    );
  return checks;
};

/** Checks the order of the headings. */
const checkHeadings = ({ headings }: PageFacts): Check[] => {
  const checks: Check[] = [];
  const tops = headings.filter(({ level }) => level === 1);
  if (!headings.length)
    return [{ level: "missing", text: "There are no headings." }];
  if (!tops.length)
    checks.push({ level: "missing", text: "There is no main heading (h1)." });
  else if (tops.length > 1)
    checks.push({
      level: "advice",
      text: `There are ${tops.length} main headings (h1). Google copes with that, but one makes the topic clearer.`,
    });
  else
    checks.push({
      level: "good",
      text: `Main heading: ${short(tops[0].text)}`,
    });
  const jump = headings.find(
    ({ level }, index) => index > 0 && level > headings[index - 1].level + 1,
  );
  if (jump)
    checks.push({
      level: "advice",
      text: `A level is skipped before "${short(jump.text)}" (h${jump.level}). Screen reader users find their way by levels.`,
    });
  const blank = headings.filter(({ text }) => !text).length;
  if (blank)
    checks.push({
      level: "advice",
      text: `${blank} ${blank === 1 ? "heading has" : "headings have"} no words.`,
    });
  return checks;
};

/** Checks the pictures and links. */
const checkMedia = (page: PageFacts, links: LinkSummary): Check[] => {
  const checks: Check[] = [];
  const bare = page.images.filter(({ alt }) => alt === undefined);
  if (bare.length)
    checks.push({
      level: "advice",
      text: `${formatCount(bare.length)} of ${formatCount(page.images.length)} pictures have no alt text, for example ${short(bare[0].src || "one without an address")}. Decorative ones need an empty alt="".`,
    });
  else if (page.images.length)
    checks.push({
      level: "good",
      text: `All ${formatCount(page.images.length)} pictures have an alt attribute.`,
    });
  if (links.unnamed.length)
    checks.push({
      level: "advice",
      text: `${formatCount(links.unnamed.length)} ${links.unnamed.length === 1 ? "link has" : "links have"} no words, for example the one to ${short(links.unnamed[0].href)}.`,
    });
  if (links.vague.length)
    checks.push({
      level: "advice",
      text: `${formatCount(links.vague.length)} ${links.vague.length === 1 ? "link says" : "links say"} only something like "${links.vague[0].text}". Name what is behind the link.`,
    });
  if (!links.inside)
    checks.push({
      level: "advice",
      text: "No link leads to another page of the site.",
    });
  const insecure = [
    ...page.images.map(({ src }) => src),
    ...page.links.map(({ href }) => href),
  ].filter((address) => /^http:\/\//i.test(address)).length;
  if (insecure)
    checks.push({
      level: "advice",
      text: `${formatCount(insecure)} ${insecure === 1 ? "address starts" : "addresses start"} with http instead of https.`,
    });
  return checks;
};

/** Checks the amount of text and the structured data. */
const checkContent = (page: PageFacts, words: number): Check[] => {
  const checks: Check[] = [];
  if (words < 50 && page.scripts)
    checks.push({
      level: "missing",
      text: `There are only ${words} words in this source. Scripts probably add the rest. Google can run scripts, but many other crawlers and link previews can't.`,
    });
  const broken = page.schemas.filter(({ error }) => error).length;
  const types = [...new Set(page.schemas.flatMap((schema) => schema.types))];
  if (broken)
    checks.push({
      level: "missing",
      text: `${broken === 1 ? "One block" : `${broken} blocks`} of structured data can't be read, because the JSON has a mistake.`,
    });
  if (types.length)
    checks.push({
      level: "good",
      text: `Structured data: ${types.slice(0, 10).join(", ")}`,
    });
  else if (!broken)
    checks.push({
      level: "advice",
      text: "There is no structured data. It is optional, and useful for shops, events, jobs, recipes and local businesses.",
    });
  return checks;
};

/** Looks for a phrase in the places where readers and search engines look first. */
export const checkPhrase = (
  page: PageFacts,
  phrase: string,
  address: string,
): Check[] => {
  const wanted = plain(phrase);
  if (!wanted) return [];
  const text = plain(page.text);
  // Counts how often the phrase stands in the text, as whole words.
  const pieces = text.split(wanted);
  const count = pieces
    .slice(1)
    .filter(
      (after, index) =>
        !/[\p{L}\p{N}\p{M}]$/u.test(pieces[index]) &&
        !/^[\p{L}\p{N}\p{M}]/u.test(after),
    ).length;
  const slug = wanted.replace(/[^\p{L}\p{N}\p{M}]+/gu, "-");
  let path = address.toLowerCase();
  try {
    path = decodeURIComponent(path);
  } catch {
    // Not a valid percent code: compare it as it is.
  }
  const places: [string, boolean][] = [
    ["title", page.titles.some((title) => plain(title).includes(wanted))],
    [
      "main heading",
      page.headings.some(
        (heading) =>
          heading.level === 1 && plain(heading.text).includes(wanted),
      ),
    ],
    [
      "meta description",
      page.descriptions.some((entry) => plain(entry).includes(wanted)),
    ],
    [
      "first 100 words",
      text.split(" ").slice(0, 100).join(" ").includes(wanted),
    ],
    ...(address
      ? ([["address", path.includes(slug)]] as [string, boolean][])
      : []),
  ];
  const found = places.filter(([, isThere]) => isThere).map(([name]) => name);
  const absent = places.filter(([, isThere]) => !isThere).map(([name]) => name);
  return [
    ...(found.length
      ? [{ level: "good" as const, text: `Found in: ${found.join(", ")}.` }]
      : []),
    ...(absent.length
      ? [
          {
            level: "advice" as const,
            text: `Not in: ${absent.join(", ")}. A close variation is fine, so add it only where it reads well.`,
          },
        ]
      : []),
    {
      level: count ? ("good" as const) : ("advice" as const),
      text: count
        ? `It stands ${formatCount(count)} ${count === 1 ? "time" : "times"} in the text.`
        : "The text never uses this exact phrase.",
    },
  ];
};

/** Checks a whole page. */
export const reviewPage = (
  page: PageFacts,
  { phrase = "", address = "" }: { phrase?: string; address?: string } = {},
): Report => {
  const words = extractWords(page.text);
  const links = sumLinks(
    page.links,
    hostOf(address || page.canonicals[0] || ""),
  );
  return {
    sections: [
      { title: "Search and sharing tags", checks: checkTags(page) },
      {
        title: "Your search phrase",
        checks: checkPhrase(page, phrase, address),
      },
      { title: "Headings", checks: checkHeadings(page) },
      { title: "Pictures and links", checks: checkMedia(page, links) },
      {
        title: "Text and structured data",
        checks: checkContent(page, words.length),
      },
    ].filter(({ checks }) => checks.length),
    words: words.length,
    links,
    topWords: countTopWords(words),
  };
};
