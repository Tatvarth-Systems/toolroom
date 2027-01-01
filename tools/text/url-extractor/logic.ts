import { toCsv } from "@/lib/csv";

import { filterByTerms, tally, type Found } from "../_kit/extract";
import { isTracking } from "../../developer/url-parser/logic";

export type LinkSort = "found" | "az" | "domain";

export type LinkOptions = {
  unique: boolean;
  /** Also find links that start with www. and give them https://. */
  www: boolean;
  /** Remove tracking parameters such as utm_source, fbclid and gclid. */
  stripTracking: boolean;
  /** List each website once instead of every link. */
  domainsOnly: boolean;
  sort: LinkSort;
  include: string;
  exclude: string;
};

export const DEFAULT_LINK_OPTIONS: LinkOptions = {
  unique: true,
  www: true,
  stripTracking: false,
  domainsOnly: false,
  sort: "found",
  include: "",
  exclude: "",
};

export type Link = { url: string; domain: string; count: number };

export type LinkResult = {
  links: Link[];
  found: number;
  distinct: number;
  /** Links that had tracking parameters removed. */
  cleaned: number;
};

/** A link up to a space, a quote or a comma that the next link follows; an apostrophe stays only before a letter. */
const LINK =
  /\b(?:https?:\/\/|www\.)(?:(?![,;]https?:\/\/)[^\s<>"'`{}|\\^]|'(?=\p{L}))+/giu;

/** Takes tracking parameters out of an address and leaves every other character as it was. */
const withoutTracking = (link: string): string => {
  const [address, ...hash] = link.split("#");
  const at = address.indexOf("?");
  if (at < 0) return link;
  const parts = address.slice(at + 1).split("&");
  const kept = parts.filter((part) => !isTracking(part.split("=")[0]));
  if (kept.length === parts.length) return link;
  return [
    address.slice(0, at) + (kept.length ? `?${kept.join("&")}` : ""),
    ...hash,
  ].join("#");
};

/** Removes punctuation that ends the sentence around a link rather than the link itself. */
export const trimLink = (link: string): string => {
  let url = link.replace(/&amp;/g, "&");
  for (;;) {
    const last = url.at(-1);
    if (!last) return url;
    if (".,;:!?'\"*”’»…।॥、。".includes(last)) url = url.slice(0, -1);
    else if (last === ")" && url.split("(").length <= url.split(")").length - 1)
      url = url.slice(0, -1);
    else if (last === "]" && url.split("[").length <= url.split("]").length - 1)
      url = url.slice(0, -1);
    else return url;
  }
};

/** Reads a link as a URL, adding https:// to www. links; undefined if it isn't one. */
const parse = (link: string): URL | undefined => {
  try {
    const url = new URL(/^www\./i.test(link) ? `https://${link}` : link);
    return url.hostname.includes(".") ? url : undefined;
  } catch {
    return undefined;
  }
};

/** Finds every web link in a text, cleans it up and removes repeats, or lists the websites they point to. */
export const extractLinks = (
  text: string,
  options: LinkOptions,
): LinkResult => {
  const found: (Found & { domain: string })[] = [];
  let cleaned = 0;
  for (const [match] of text.matchAll(LINK)) {
    if (!options.www && /^www\./i.test(match)) continue;
    const written = trimLink(match);
    const url = parse(written);
    if (!url) continue;
    const domain = url.hostname.replace(/^www\./, "");
    let value = /^www\./i.test(written) ? `https://${written}` : written;
    if (options.stripTracking) {
      const clean = withoutTracking(value);
      if (clean !== value) cleaned++;
      value = clean;
    }
    found.push(
      options.domainsOnly
        ? { value: domain, key: domain, domain }
        : { value, key: new URL(value).href.replace(/\/$/, ""), domain },
    );
  }

  const tallied = tally(found, options.unique || options.domainsOnly);
  let links: Link[] = tallied.map((item) => ({
    url: item.value,
    domain: item.domain,
    count: item.count,
  }));
  links = filterByTerms(
    links,
    (link) => link.url,
    options.include,
    options.exclude,
  );
  if (options.sort === "az") links.sort((a, b) => a.url.localeCompare(b.url));
  else if (options.sort === "domain")
    links.sort(
      (a, b) => a.domain.localeCompare(b.domain) || a.url.localeCompare(b.url),
    );

  return { links, found: found.length, distinct: tallied.length, cleaned };
};

/** Writes the links as CSV with their website and how often each was found. */
export const linksCsv = (
  links: readonly Link[],
  domainsOnly: boolean,
): string =>
  toCsv([
    [
      domainsOnly ? "Website" : "Link",
      ...(domainsOnly ? [] : ["Website"]),
      "Times found",
    ],
    ...links.map((link) => [
      link.url,
      ...(domainsOnly ? [] : [link.domain]),
      String(link.count),
    ]),
  ]);
