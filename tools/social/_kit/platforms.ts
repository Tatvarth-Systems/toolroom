import type { CountRule } from "./count";

/** When all figures below were last compared with their sources. */
export const PLATFORMS_CHECKED = "2026-12-31";

/**
 * How sure a figure is:
 * - "official": the platform publishes it on the page in `source`.
 * - "reported": widely reported and seen in the apps, but not on an official page that we could open.
 */
export type Basis = "official" | "reported";

export type TextLimit = {
  id: string;
  platform: string;
  /** What is limited, such as "Post" or "Title". */
  part: string;
  limit: number;
  count: CountRule;
  basis: Basis;
  source?: string;
};

/** Text limits of each platform. Review them every January and July. */
export const TEXT_LIMITS = [
  {
    id: "x",
    platform: "X",
    part: "Post",
    limit: 280,
    count: "x",
    basis: "official",
    source: "https://docs.x.com/fundamentals/counting-characters",
  },
  {
    id: "threads",
    platform: "Threads",
    part: "Post",
    limit: 500,
    count: "threads",
    basis: "official",
    source: "https://developers.facebook.com/docs/threads/posts",
  },
  {
    id: "bluesky",
    platform: "Bluesky",
    part: "Post",
    limit: 300,
    count: "graphemes",
    basis: "official",
    source:
      "https://github.com/bluesky-social/atproto/blob/main/packages/api/lexicons/app/bsky/feed/post.json",
  },
  {
    id: "mastodon",
    platform: "Mastodon",
    part: "Post",
    limit: 500,
    count: "mastodon",
    basis: "official",
    source: "https://docs.joinmastodon.org/user/posting/",
  },
  {
    id: "instagram",
    platform: "Instagram",
    part: "Caption",
    limit: 2200,
    count: "utf16",
    basis: "official",
    source:
      "https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media",
  },
  {
    id: "linkedin",
    platform: "LinkedIn",
    part: "Post",
    limit: 3000,
    count: "utf16",
    basis: "official",
    source: "https://www.linkedin.com/help/linkedin/answer/a528176",
  },
  {
    id: "facebook",
    platform: "Facebook",
    part: "Post",
    limit: 63206,
    count: "utf16",
    basis: "reported",
  },
  {
    // The limit for videos sent through TikTok's own interface for apps. The page didn't open on 2026-12-31.
    id: "tiktok",
    platform: "TikTok",
    part: "Video caption",
    limit: 2200,
    count: "utf16",
    basis: "official",
    source:
      "https://developers.tiktok.com/doc/content-posting-api-reference-direct-post",
  },
  {
    id: "youtube-title",
    platform: "YouTube",
    part: "Title",
    limit: 100,
    count: "utf16",
    basis: "official",
    source: "https://developers.google.com/youtube/v3/docs/videos",
  },
  {
    id: "youtube-description",
    platform: "YouTube",
    part: "Description",
    limit: 5000,
    count: "utf16",
    basis: "official",
    source: "https://developers.google.com/youtube/v3/docs/videos",
  },
  {
    id: "pinterest-title",
    platform: "Pinterest",
    part: "Pin title",
    limit: 100,
    count: "utf16",
    basis: "official",
    source:
      "https://help.pinterest.com/en/business/article/pinterest-product-specs",
  },
  {
    id: "pinterest-description",
    platform: "Pinterest",
    part: "Pin description",
    limit: 800,
    count: "utf16",
    basis: "official",
    source:
      "https://help.pinterest.com/en/business/article/pinterest-product-specs",
  },
  {
    id: "telegram",
    platform: "Telegram",
    part: "Message",
    limit: 4096,
    count: "utf16",
    basis: "official",
    source: "https://core.telegram.org/bots/api#sendmessage",
  },
  {
    id: "telegram-caption",
    platform: "Telegram",
    part: "Photo caption",
    limit: 1024,
    count: "utf16",
    basis: "official",
    source: "https://core.telegram.org/bots/api#sendphoto",
  },
  {
    id: "bluesky-bio",
    platform: "Bluesky",
    part: "Bio",
    limit: 256,
    count: "graphemes",
    basis: "official",
    source:
      "https://github.com/bluesky-social/atproto/blob/main/packages/api/lexicons/app/bsky/actor/profile.json",
  },
  {
    id: "x-bio",
    platform: "X",
    part: "Bio",
    limit: 160,
    count: "x",
    basis: "reported",
  },
  {
    id: "instagram-bio",
    platform: "Instagram",
    part: "Bio",
    limit: 150,
    count: "utf16",
    basis: "reported",
  },
  {
    id: "linkedin-headline",
    platform: "LinkedIn",
    part: "Headline",
    limit: 220,
    count: "utf16",
    basis: "reported",
  },
] as const satisfies readonly TextLimit[];

export type TextLimitId = (typeof TEXT_LIMITS)[number]["id"];

/** Gives one text limit by its name. */
export const textLimit = (id: TextLimitId): TextLimit =>
  TEXT_LIMITS.find((entry) => entry.id === id) as TextLimit;

/**
 * Most hashtags and mentions on one Instagram post. The reference for apps still named 30 hashtags on 2026-12-31.
 * Hashtags: https://help.instagram.com/351460621611097 ("You can use up to 5 tags on a post").
 * Mentions: the reference of the Instagram API, as for the caption above.
 */
export const INSTAGRAM_TAGS = { hashtags: 5, mentions: 20 } as const;

/** YouTube ignores all hashtags of a video that has more. https://support.google.com/youtube/answer/6390658 */
export const YOUTUBE_HASHTAGS = 60;

/** Where a feed cuts a post and shows "more". */
export type Fold = { characters: number; lines: number };

/**
 * No platform publishes these. They are typical for phones and change with the
 * width of the letters, so pages have to call them approximate.
 */
export const FOLDS = {
  instagram: { characters: 125, lines: 2 },
  linkedin: { characters: 210, lines: 3 },
} as const satisfies Record<string, Fold>;
