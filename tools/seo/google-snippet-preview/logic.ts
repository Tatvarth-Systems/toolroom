import type { Check } from "@/components/tool/check-list";
import { encodeEntities } from "@/tools/developer/html-entity-encoder/logic";

export type Device = "desktop" | "mobile";

/**
 * Room for a title and a description in pixels, and the font sizes they are measured at.
 * Google publishes no such figures and says only that it cuts to fit the device. These are the
 * estimates most preview tools work with, and the page calls them that.
 */
export const ROOM = {
  desktop: { title: 580, titleSize: 20, description: 920, descriptionSize: 14 },
  mobile: { title: 600, titleSize: 18, description: 680, descriptionSize: 14 },
} as const satisfies Record<Device, Record<string, number>>;

/** Measures a text in pixels at a font size. */
export type Measure = (text: string, size: number) => number;

export type Snippet = { title: string; description: string; url: string };

const ELLIPSIS = " ...";

/** Joins runs of white space, as a browser does. */
const tidy = (text: string): string => text.replace(/\s+/g, " ").trim();

/** Cuts a text to a width at the end of a word, adding dots when something had to go. */
export const cutToWidth = (
  text: string,
  room: number,
  measure: (text: string) => number,
): string => {
  const whole = tidy(text);
  if (measure(whole) <= room) return whole;
  const words = whole.split(" ");
  let low = 0;
  let high = words.length;
  // The widest run of whole words that still fits with the dots behind it.
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (measure(words.slice(0, middle).join(" ") + ELLIPSIS) <= room)
      low = middle;
    else high = middle - 1;
  }
  if (low > 0)
    return (
      words
        .slice(0, low)
        .join(" ")
        .replace(/[\s,;:|–—-]+$/, "") + ELLIPSIS
    );
  // One long word: cut inside it.
  let part = "";
  for (const char of whole) {
    if (measure(part + char + ELLIPSIS) > room) break;
    part += char;
  }
  return part + ELLIPSIS;
};

/** Shows an address as a trail, e.g. "https://example.com › recipes › chai". */
export const trailOf = (address: string): { host: string; trail: string } => {
  try {
    const url = new URL(
      /^https?:/i.test(address.trim())
        ? address.trim()
        : `https://${address.trim()}`,
    );
    const steps = url.pathname
      .split("/")
      .filter(Boolean)
      .map((step) => {
        try {
          return decodeURIComponent(step);
        } catch {
          return step;
        }
      });
    return {
      host: url.hostname.replace(/^www\./, ""),
      trail: [`${url.protocol}//${url.host}`, ...steps].join(" › "),
    };
  } catch {
    return { host: "example.com", trail: "https://example.com" };
  }
};

/** Splits a text into pieces and marks those that match a search word, as Google does in bold. */
export const markWords = (
  text: string,
  search: string,
): { text: string; match: boolean }[] => {
  const words = [
    ...new Set(tidy(search).toLowerCase().split(" ").filter(Boolean)),
  ].map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return [{ text, match: false }];
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])(${words.sort((a, b) => b.length - a.length).join("|")})(?![\\p{L}\\p{N}])`,
    "giu",
  );
  // Splitting with a group puts the matches at every second place.
  return text
    .split(pattern)
    .map((piece, index) => ({ text: piece, match: index % 2 === 1 }))
    .filter((piece) => piece.text);
};

/** Writes the tags for the head of the page. */
export const writeHead = ({ title, description, url }: Snippet): string => {
  /** Makes a text safe inside a tag. */
  const safe = (text: string) => encodeEntities(tidy(text), "markup", "named");
  return [
    title.trim() && `<title>${safe(title)}</title>`,
    description.trim() &&
      `<meta name="description" content="${safe(description)}">`,
    /^https?:\/\/[^\s/]+/i.test(url.trim()) &&
      `<link rel="canonical" href="${safe(url)}">`,
  ]
    .filter(Boolean)
    .join("\n");
};

/** Says what stands out about a title and a description. */
export const checkSnippet = (
  { title, description }: Snippet,
  search: string,
  measure: Measure,
): Check[] => {
  const checks: Check[] = [];
  /** Adds a line to the list. */
  const add = (level: Check["level"], text: string) =>
    checks.push({ level, text });
  const name = tidy(title);
  const text = tidy(description);
  const { titleSize, descriptionSize } = ROOM.desktop;

  if (!name) add("missing", "The page has no title. Google will make one up.");
  else if (measure(name, titleSize) > ROOM.desktop.title)
    add(
      "advice",
      "The title is likely to be cut on a computer. Move the important words to the front.",
    );
  else if (name.length < 15)
    add("advice", "The title is very short. Say what the page is about.");
  else add("good", "The title should fit.");

  if (!text)
    add(
      "advice",
      "There is no description. Google will pick a passage from the page.",
    );
  else if (measure(text, descriptionSize) > ROOM.desktop.description)
    add("advice", "The description is likely to be cut on a computer.");
  else if (measure(text, descriptionSize) > ROOM.mobile.description)
    add(
      "good",
      "The description should fit on a computer. A phone may cut the end.",
    );
  else add("good", "The description should fit on computers and phones.");

  if (name.length > 10 && name === name.toUpperCase() && /[A-Z]/.test(name))
    add("advice", "The title is all in capitals, which is harder to read.");
  const parts = name
    .toLowerCase()
    .split(/\s*[|–—·:]\s*|\s+-\s+/)
    .filter(Boolean);
  if (new Set(parts).size < parts.length)
    add("advice", "A part of the title appears twice.");
  if (name && text.toLowerCase() === name.toLowerCase())
    add("advice", "Title and description say the same. Use the room for more.");
  if (tidy(search) && name) {
    /** Says whether every search word is in a text. */
    const hasAll = (where: string) =>
      tidy(search)
        .split(" ")
        .every((word) => markWords(where, word).some(({ match }) => match));
    if (hasAll(name)) add("good", "All of the search words are in the title.");
    else if (hasAll(`${name} ${text}`))
      add(
        "good",
        "The search words are in the title and description together.",
      );
    else
      add(
        "advice",
        "Some of the search words are in neither title nor description.",
      );
  }
  return checks;
};

export type PageRow = {
  url: string;
  title: string;
  description: string;
  titleWidth: number;
  descriptionWidth: number;
  notes: string[];
};

/** Finds the column for a purpose by its header, as crawlers and shop systems name them. */
const findColumn = (headers: readonly string[], pattern: RegExp): number =>
  headers.findIndex((header) => pattern.test(header.trim()));

/** Checks the titles and descriptions of many pages from a table with a header row. */
export const checkPages = (
  headers: readonly string[],
  rows: readonly (readonly string[])[],
  measure: Measure,
): PageRow[] | undefined => {
  const titleAt = findColumn(
    headers,
    /^(?:page |meta |seo )?title(?: tag| 1)?$/i,
  );
  const descriptionAt = findColumn(
    headers,
    /^(?:page |meta |seo )?description(?: tag| 1)?$/i,
  );
  const urlAt = findColumn(
    headers,
    /^(?:url|address|page|link|permalink|handle)$/i,
  );
  if (titleAt < 0 && descriptionAt < 0) return undefined;
  const pages = rows.map((row) => ({
    url: row[urlAt]?.trim() ?? "",
    title: tidy(row[titleAt] ?? ""),
    description: tidy(row[descriptionAt] ?? ""),
  }));
  /** Counts how often each text is used, ignoring case. */
  const tally = (key: "title" | "description") => {
    const counts = new Map<string, number>();
    for (const page of pages) {
      const text = page[key].toLowerCase();
      if (text) counts.set(text, (counts.get(text) ?? 0) + 1);
    }
    return counts;
  };
  const titles = tally("title");
  const descriptions = tally("description");
  return pages.map((page) => {
    const titleWidth = Math.round(measure(page.title, ROOM.desktop.titleSize));
    const descriptionWidth = Math.round(
      measure(page.description, ROOM.desktop.descriptionSize),
    );
    const notes = [
      titleAt >= 0 && !page.title && "No title",
      titleWidth > ROOM.desktop.title && "Title may be cut",
      (titles.get(page.title.toLowerCase()) ?? 0) > 1 && "Title used twice",
      descriptionAt >= 0 && !page.description && "No description",
      descriptionWidth > ROOM.desktop.description && "Description may be cut",
      (descriptions.get(page.description.toLowerCase()) ?? 0) > 1 &&
        "Description used twice",
    ].filter((note): note is string => Boolean(note));
    return { ...page, titleWidth, descriptionWidth, notes };
  });
};
