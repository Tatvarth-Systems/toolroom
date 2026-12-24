import {
  parseUrl,
  readQuery,
  withParams,
} from "@/tools/developer/url-parser/logic";

import { CHANNEL_SOURCES } from "./channel-sources";

export type Tags = {
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
  id: string;
};

/** Where a link will be put. Each place gets a link of its own. */
export type Place = Pick<Tags, "source" | "medium" | "content">;

export type Tidy = {
  lower: boolean;
  /** What to write instead of spaces; "" leaves them. */
  joiner: "-" | "_" | "";
};

const NAMES = {
  source: "utm_source",
  medium: "utm_medium",
  campaign: "utm_campaign",
  id: "utm_id",
  term: "utm_term",
  content: "utm_content",
} as const satisfies Record<keyof Tags, string>;

const KEYS = Object.keys(NAMES) as (keyof Tags)[];

/** Writes a value the same way each time, since Analytics treats Sale and sale as two things. */
export const tidyValue = (value: string, { lower, joiner }: Tidy): string => {
  const trimmed = value
    .replace(/\p{Surrogate}/gu, "")
    .trim()
    .replace(/\s+/g, joiner || " ");
  return lower ? trimmed.toLowerCase() : trimmed;
};

export type Tagged = { address: string; link?: string; error?: string };

/** Adds tags to an address. Its other parameters and the part after # stay; old tags are replaced. */
export const tagLink = (address: string, tags: Tags): Tagged => {
  const parsed = parseUrl(address);
  if (!parsed.ok) return { address, error: parsed.error };
  const { protocol, host, href } = parsed.value;
  if (!/^https?$/.test(protocol))
    return { address, error: "Only web addresses can carry tags." };
  if (!host.includes(".") && host !== "localhost")
    return { address, error: "This isn't a complete web address." };
  const old = new Set<string>(Object.values(NAMES));
  const kept = readQuery(new URL(href).search).filter(
    ({ key }) => !old.has(key.toLowerCase()),
  );
  const added = KEYS.filter((key) => tags[key]).map((key) => ({
    key: NAMES[key],
    value: tags[key],
  }));
  return { address, link: withParams(href, [...kept, ...added]) };
};

const PAID = /^(?:.*cp.*|ppc|retargeting|paid.*)$/;
const SHOP = /^.*(?:(?:[^a-df-z]|^)shop|shopping).*$/;
const EMAIL = /^e[-_ ]?mail$/;
const SOCIAL = /^(?:social|social[- ](?:network|media)|sm)$/;

/**
 * Names the channel in which Google Analytics files a visit, by its rules for tagged links
 * (https://support.google.com/analytics/answer/9756891), checked in Google's order.
 */
export const channelOf = (
  tags: Pick<Tags, "source" | "medium" | "campaign">,
): string => {
  const [source, medium, campaign] = [
    tags.source,
    tags.medium,
    tags.campaign,
  ].map((value) => value.trim().toLowerCase());
  const isPaid = PAID.test(medium);
  const { social, search, shopping, video } = CHANNEL_SOURCES;
  const rules: [boolean, string][] = [
    [campaign.includes("cross-network"), "Cross-network"],
    [isPaid && (shopping.has(source) || SHOP.test(campaign)), "Paid Shopping"],
    [isPaid && search.has(source), "Paid Search"],
    [isPaid && social.has(source), "Paid Social"],
    [isPaid && video.has(source), "Paid Video"],
    [
      /^(?:display|banner|expandable|interstitial|cpm)$/.test(medium),
      "Display",
    ],
    [isPaid, "Paid Other"],
    [shopping.has(source) || SHOP.test(campaign), "Organic Shopping"],
    [social.has(source) || SOCIAL.test(medium), "Organic Social"],
    [video.has(source) || medium.includes("video"), "Organic Video"],
    [search.has(source) || medium === "organic", "Organic Search"],
    [medium === "ai-assistant", "AI Assistant"],
    [/^(?:referral|app|link)$/.test(medium), "Referral"],
    [EMAIL.test(source) || EMAIL.test(medium), "Email"],
    [medium === "affiliate", "Affiliates"],
    [medium === "audio", "Audio"],
    [source === "sms" || medium === "sms", "SMS"],
    [
      /push$|mobile|notification/.test(medium) || source === "firebase",
      "Mobile Push Notifications",
    ],
  ];
  return rules.find(([matches]) => matches)?.[1] ?? "Unassigned";
};

/** Lists what may spoil the statistics later. */
export const findProblems = (
  tags: readonly Tags[],
  addresses: readonly string[],
): string[] => {
  const values = tags.flatMap((tag) => KEYS.map((key) => tag[key]));
  /** Tells whether any row lacks a tag. */
  const lacks = (key: keyof Tags) => tags.some((tag) => !tag[key]);
  const missing = (["source", "medium", "campaign"] as const).filter(lacks);
  const problems: string[] = [];
  if (missing.length)
    problems.push(
      `Fill in ${missing.join(", ")}. Google recommends to always set source, medium and campaign.`,
    );
  if (values.some((value) => /\p{Lu}/u.test(value)))
    problems.push(
      "There are capital letters. Analytics counts Sale and sale as two different values.",
    );
  if (
    [...values, ...addresses].some((value) =>
      /[^\s@/?&=]+(?:@|%40)[^\s@/?&=]+\.[a-z]{2,}/i.test(value),
    )
  )
    problems.push(
      "This looks like an email address. Google doesn't allow personal data in Analytics, so use a code instead.",
    );
  const seen = tags.map((tag) => KEYS.map((key) => tag[key]).join("\n"));
  if (new Set(seen).size < seen.length)
    problems.push(
      "Two places have the same tags, so their visits can't be told apart. Give each its own content.",
    );
  return problems;
};

export type Row = Tagged & { tags: Tags; channel: string };

export type Built = { rows: Row[]; problems: string[] };

/** Makes one link for each address and place. */
export const buildLinks = (
  text: string,
  places: readonly Place[],
  shared: Pick<Tags, "campaign" | "term" | "id">,
  tidy: Tidy,
): Built => {
  const addresses = [
    ...new Set(
      text
        .split(/\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    ),
  ];
  const all = places
    .map((place) => {
      const tags = { ...place, ...shared };
      return Object.fromEntries(
        KEYS.map((key) => [key, tidyValue(tags[key], tidy)]),
      ) as Tags;
    })
    .filter((tags) => tags.source || tags.medium || tags.content);
  if (!addresses.length || !all.length) return { rows: [], problems: [] };
  return {
    rows: addresses.flatMap((address) => {
      const rows = all.map((tags) => ({
        ...tagLink(address, tags),
        tags,
        channel: channelOf(tags),
      }));
      // A wrong address is wrong for each place, so once is enough.
      return rows[0].error ? rows.slice(0, 1) : rows;
    }),
    problems: findProblems(all, addresses),
  };
};

/** Lists the links as rows of a spreadsheet. */
export const linkTable = (rows: readonly Row[]): string[][] => [
  ["Page", ...KEYS.map((key) => NAMES[key]), "Link", "Analytics channel"],
  ...rows.map(({ address, link, tags, channel }) => [
    address,
    ...KEYS.map((key) => tags[key]),
    link ?? "",
    channel,
  ]),
];
