export type PageImage = {
  src: string;
  /** Undefined when the attribute is missing; blank marks a decorative picture. */
  alt: string | undefined;
};

export type PageLink = { href: string; text: string; nofollow: boolean };

/** Structured data found in one script: the types in it, or why it can't be read. */
export type PageSchema = { types: string[]; error: boolean };

/** What the source of a page tells a search engine. */
export type PageFacts = {
  titles: string[];
  descriptions: string[];
  canonicals: string[];
  /** Contents of the robots and googlebot meta tags, in lower case. */
  robots: string[];
  lang: string;
  viewport: boolean;
  /** Names of the og: tags that have a value. */
  shareTags: string[];
  headings: { level: number; text: string }[];
  images: PageImage[];
  links: PageLink[];
  schemas: PageSchema[];
  scripts: number;
  /** The words of the page, with a line break between blocks. */
  text: string;
};

const HIDDEN = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "TEMPLATE",
  "SVG",
  "HEAD",
]);
const INLINE = new Set(
  "A ABBR B BDI BDO CITE CODE DEL DFN EM FONT I INS KBD MARK Q S SAMP SMALL SPAN STRONG SUB SUP TIME U VAR WBR".split(
    " ",
  ),
);

/** Joins runs of white space into single spaces. */
const tidy = (text: string | null | undefined): string =>
  (text ?? "").replace(/\s+/g, " ").trim();

/** Collects the words of an element, keeping blocks apart and leaving out code. */
const collectText = (node: Node, parts: string[]) => {
  for (const child of node.childNodes) {
    if (child.nodeType === 3) parts.push(child.nodeValue ?? "");
    if (child.nodeType !== 1) continue;
    const name = child.nodeName.toUpperCase();
    if (HIDDEN.has(name)) continue;
    const isInline = INLINE.has(name);
    if (!isInline) parts.push("\n");
    collectText(child, parts);
    if (!isInline) parts.push("\n");
  }
};

/** Finds every @type inside a piece of structured data. */
const typesIn = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.flatMap(typesIn);
  if (typeof value !== "object" || value === null) return [];
  const { "@type": type, ...rest } = value as Record<string, unknown>;
  return [
    ...(Array.isArray(type) ? type : [type]).filter(
      (name): name is string => typeof name === "string",
    ),
    ...Object.values(rest).flatMap(typesIn),
  ];
};

/** Reads one script of structured data. */
const readSchema = (source: string): PageSchema => {
  try {
    return { types: [...new Set(typesIn(JSON.parse(source)))], error: false };
  } catch {
    return { types: [], error: true };
  }
};

/** Names an element the way a screen reader would: its label, its words, or the words for its picture. */
const nameOf = (element: Element): string =>
  tidy(element.getAttribute("aria-label")) ||
  tidy(element.textContent) ||
  tidy(
    [...element.querySelectorAll("img[alt]")]
      .map((image) => image.getAttribute("alt"))
      .join(" "),
  ) ||
  tidy(element.getAttribute("title"));

/** Reads the source of a page. It is parsed apart from this page, so nothing in it runs or loads. Browser only. */
export const readPage = (html: string): PageFacts => {
  const page = new DOMParser().parseFromString(html, "text/html");
  /** Lists the contents of the meta tags with one of these names. */
  const metas = (...names: string[]) =>
    [...page.querySelectorAll("meta[name]")]
      .filter((tag) =>
        names.includes((tag.getAttribute("name") ?? "").toLowerCase()),
      )
      .map((tag) => tidy(tag.getAttribute("content")));
  const parts: string[] = [];
  if (page.body) collectText(page.body, parts);
  return {
    // An SVG has titles of its own, which aren't the title of the page.
    titles: [...page.querySelectorAll("title")]
      .filter((title) => !title.closest("svg"))
      .map((title) => tidy(title.textContent)),
    descriptions: metas("description"),
    canonicals: [...page.querySelectorAll('link[rel~="canonical" i]')].map(
      (link) => tidy(link.getAttribute("href")),
    ),
    robots: metas("robots", "googlebot").map((value) => value.toLowerCase()),
    lang: tidy(page.documentElement.getAttribute("lang")),
    viewport: metas("viewport").length > 0,
    shareTags: [...page.querySelectorAll('meta[property^="og:"]')]
      .filter((tag) => tidy(tag.getAttribute("content")))
      .map((tag) => tag.getAttribute("property") ?? ""),
    headings: [...page.querySelectorAll("h1, h2, h3, h4, h5, h6")].map(
      (heading) => ({
        level: Number(heading.nodeName[1]),
        text: nameOf(heading),
      }),
    ),
    images: [...page.querySelectorAll("img")].map((image) => ({
      src: image.getAttribute("src") ?? image.getAttribute("data-src") ?? "",
      alt: image.getAttribute("alt") ?? undefined,
    })),
    links: [...page.querySelectorAll("a[href]")].map((link) => ({
      href: (link.getAttribute("href") ?? "").trim(),
      text: nameOf(link),
      nofollow: /\b(?:nofollow|sponsored|ugc)\b/i.test(
        link.getAttribute("rel") ?? "",
      ),
    })),
    schemas: [
      ...page.querySelectorAll('script[type="application/ld+json" i]'),
    ].map((script) => readSchema(script.textContent ?? "")),
    scripts: page.querySelectorAll('script:not([type="application/ld+json" i])')
      .length,
    text: parts.join("").split("\n").map(tidy).filter(Boolean).join("\n"),
  };
};
