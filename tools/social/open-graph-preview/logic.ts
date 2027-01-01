import type { Check } from "@/components/tool/check-list";
import {
  decodeEntities,
  encodeEntities,
} from "@/tools/developer/html-entity-encoder/logic";

export type PageTags = {
  title: string;
  description: string;
  url: string;
  image: string;
  imageAlt: string;
  siteName: string;
  /** og:type, such as website or article. */
  type: string;
  /** twitter:card, which sets the size of the picture on X. */
  card: string;
};

export const NO_TAGS: PageTags = {
  title: "",
  description: "",
  url: "",
  image: "",
  imageAlt: "",
  siteName: "",
  type: "",
  card: "",
};

/** What the source of a page holds, with the names that were found. */
export type Source = {
  tags: PageTags;
  /** Fields that came from a stand-in, such as the page title instead of og:title. */
  borrowed: (keyof PageTags)[];
};

/** Most of a page that is searched; tags belong at the top. */
const MOST = 1_000_000;

/** Reads the attributes of one HTML tag. */
const readAttributes = (text: string): Map<string, string> =>
  new Map(
    [
      ...text.matchAll(
        /([^\s=/"'>]{1,60})\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g,
      ),
    ].map(([, name, double, single, bare]) => [
      name.toLowerCase(),
      decodeEntities(double ?? single ?? bare ?? "").output.trim(),
    ]),
  );

/** Finds the sharing tags in the source of a page. */
export const readSource = (html: string): Source => {
  const head = html
    .slice(0, MOST)
    .replace(/<!--[\s\S]*?(?:-->|$)/g, "")
    .replace(/<(script|style|svg)\b[\s\S]*?(?:<\/\1\s*>|$)/gi, "");
  const found = new Map<string, string>();
  // Tag by tag, so that a page with open quotes can't make the search slow.
  for (const part of head.split(/<meta\b/i).slice(1)) {
    const inside = /^(?:[^>"']|"[^"]*"|'[^']*')*(?=>)/.exec(part)?.[0];
    if (inside === undefined) continue;
    const attributes = readAttributes(inside);
    const name = (
      attributes.get("property") ??
      attributes.get("name") ??
      ""
    ).toLowerCase();
    const content = attributes.get("content");
    // With several pictures, the first one is shown.
    if (name && content && !found.has(name)) found.set(name, content);
  }
  const title = /<title\b[^>]*>([^<]*)/i.exec(head)?.[1] ?? "";
  const canonical = [...head.matchAll(/<link\b([^>]*)>/gi)]
    .map(([, inside]) => readAttributes(inside))
    .find((link) => link.get("rel")?.toLowerCase() === "canonical")
    ?.get("href");
  /** Takes the first name that is there. */
  const first = (...names: string[]) =>
    names.map((name) => found.get(name)).find(Boolean) ?? "";
  const own: PageTags = {
    title: first("og:title"),
    description: first("og:description"),
    url: first("og:url"),
    image: first("og:image", "og:image:url", "og:image:secure_url"),
    imageAlt: first("og:image:alt"),
    siteName: first("og:site_name"),
    type: first("og:type"),
    card: first("twitter:card"),
  };
  const standIns: Partial<PageTags> = {
    title:
      first("twitter:title") ||
      decodeEntities(title).output.replace(/\s+/g, " ").trim(),
    description: first("twitter:description", "description"),
    url: canonical ?? "",
    image: first("twitter:image", "twitter:image:src"),
    imageAlt: first("twitter:image:alt"),
  };
  const borrowed = (Object.keys(standIns) as (keyof PageTags)[]).filter(
    (key) => !own[key] && standIns[key],
  );
  return {
    tags: {
      ...own,
      ...Object.fromEntries(borrowed.map((key) => [key, standIns[key]])),
    },
    borrowed,
  };
};

/** Shows the domain as previews do, without www. */
export const domainOf = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/** Writes the tags for the head of a page. */
export const writeTags = (
  tags: PageTags,
  picture?: { width: number; height: number },
): string => {
  /** Writes one tag, or nothing when it has no value. */
  const line = (kind: "property" | "name", name: string, value: string) =>
    value.trim()
      ? [
          `<meta ${kind}="${name}" content="${encodeEntities(value.trim(), "markup", "named")}">`,
        ]
      : [];
  if (!Object.values(tags).some((value) => value.trim())) return "";
  return [
    ...line("property", "og:title", tags.title),
    ...line("property", "og:description", tags.description),
    ...line("property", "og:type", tags.type || "website"),
    ...line("property", "og:url", tags.url),
    ...line("property", "og:site_name", tags.siteName),
    ...line("property", "og:image", tags.image),
    ...(tags.image && picture
      ? [
          ...line("property", "og:image:width", String(picture.width)),
          ...line("property", "og:image:height", String(picture.height)),
        ]
      : []),
    ...line("property", "og:image:alt", tags.image && tags.imageAlt),
    ...line("name", "twitter:card", tags.card || "summary_large_image"),
  ].join("\n");
};

/** Longer titles and descriptions are cut in many previews; a rule of thumb, not a limit. */
const LONG_TITLE = 70;
const LONG_DESCRIPTION = 200;

/** Lists what is missing, what could be better and what is fine. */
export const checkTags = (
  tags: PageTags,
  borrowed: readonly (keyof PageTags)[],
  picture?: { width: number; height: number; size: number },
): Check[] => {
  const checks: Check[] = [];
  /** Adds a line to the list. */
  const add = (level: Check["level"], text: string) =>
    checks.push({ level, text });
  const names = {
    title: "og:title",
    image: "og:image",
    url: "og:url",
    type: "og:type",
  } as const;
  const missing = (Object.keys(names) as (keyof typeof names)[]).filter(
    (key) => !tags[key].trim() || borrowed.includes(key),
  );
  if (missing.length)
    add(
      "missing",
      `The Open Graph standard asks for ${missing.map((key) => names[key]).join(", ")}.`,
    );
  else add("good", "All four tags that the Open Graph standard asks for.");
  if (!tags.description.trim() || borrowed.includes("description"))
    add("advice", "Add og:description, one or two sentences.");
  for (const key of ["image", "url"] as const) {
    const value = tags[key].trim();
    if (!value) continue;
    if (!/^https?:\/\//i.test(value))
      add(
        "missing",
        `${names[key]} has to be a full address that starts with https://.`,
      );
    else if (/^http:/i.test(value))
      add("advice", `${names[key]} uses http. Use https if your site has it.`);
  }
  if (tags.image && !tags.imageAlt)
    add("advice", "Add og:image:alt, which describes the picture in words.");
  if (/\.svg(?:$|[?#])/i.test(tags.image))
    add("advice", "The picture is an SVG. Use a JPG or PNG for previews.");
  if (tags.title.length > LONG_TITLE)
    add(
      "advice",
      `The title has ${tags.title.length} characters. Many previews cut long titles, so put the important words first.`,
    );
  if (tags.description.length > LONG_DESCRIPTION)
    add("advice", "The description is long and will be cut in most previews.");
  if (tags.card && tags.card !== "summary_large_image")
    add("advice", `twitter:card is ${tags.card}, so X shows a small picture.`);
  if (!tags.card)
    add("advice", "Add twitter:card with summary_large_image for X.");
  if (picture) {
    const { width, height, size } = picture;
    const ratio = width / height;
    if (width < 200 || height < 200)
      add(
        "missing",
        `Your picture has ${width} × ${height} pixels. Facebook needs at least 200 × 200.`,
      );
    else if (width < 600 || height < 315)
      add(
        "advice",
        `Your picture has ${width} × ${height} pixels, so Facebook shows it small. Use 1200 × 630.`,
      );
    else if (ratio < 1.8 || ratio > 2)
      add(
        "advice",
        `Your picture has ${width} × ${height} pixels, and its edges are cut. 1200 × 630 fits whole.`,
      );
    else add("good", `Your picture has a good shape, ${width} × ${height}.`);
    if (size > 8 * 1024 * 1024)
      add("missing", "Your picture is larger than 8 MB, Facebook's limit.");
    else if (size > 5_000_000)
      add("advice", "Your picture is larger than 5 MB, LinkedIn's limit.");
  }
  return checks;
};
