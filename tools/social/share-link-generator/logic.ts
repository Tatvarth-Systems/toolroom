import { linkPayload } from "@/tools/business/qr-code-generator/logic";

import { countFor } from "../_kit/count";

export type Share = {
  url: string;
  text: string;
  /** Hashtags as typed, with or without #. */
  hashtags: string;
  /** Address of a picture, for Pinterest. */
  image: string;
};

export type ShareLink = {
  id: string;
  name: string;
  link: string;
  /** What the visitor finds filled in. */
  fills: string;
  /** Address of the platform's own description; unset for links that work without one. */
  source?: string;
  warning?: string;
};

/** Longest post on Bluesky, in visible characters. */
const BLUESKY = 300;
const X = 280;

/** Splits typed hashtags and takes off their # signs. */
export const readTags = (text: string): string[] => [
  ...new Set(
    text
      .split(/[\s,#]+/)
      .map((tag) => tag.replace(/[^\p{L}\p{M}\p{N}_]/gu, ""))
      .filter(Boolean),
  ),
];

/** Writes a query from the values that are filled in. */
const query = (values: Record<string, string>): string =>
  Object.entries(values)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

/** Checks the address to share. */
export const readAddress = (url: string) => linkPayload(url);

/** Makes a "share this page" link for each platform. */
export const makeShareLinks = (share: Share): ShareLink[] => {
  const url = readAddress(share.url).text;
  if (!url) return [];
  const text = share.text.trim().replace(/\p{Surrogate}/gu, "");
  const tags = readTags(share.hashtags);
  const hashed = tags.map((tag) => `#${tag}`).join(" ");
  const words = [text, hashed].filter(Boolean).join(" ");
  const all = [words, url].filter(Boolean).join("\n");
  const image = readAddress(share.image).text ?? "";
  const only = "Only the link. Title and picture come from the page.";
  return [
    {
      id: "whatsapp",
      name: "WhatsApp",
      link: `https://wa.me/?${query({ text: all })}`,
      fills: "Text, hashtags and link. The visitor picks a chat.",
      source: "https://faq.whatsapp.com/5913398998672934",
    },
    {
      id: "facebook",
      name: "Facebook",
      link: `https://www.facebook.com/sharer/sharer.php?${query({ u: url })}`,
      fills: only,
    },
    {
      id: "x",
      name: "X",
      link: `https://x.com/intent/tweet?${query({ text, url, hashtags: tags.join(",") })}`,
      fills: "Text, link and hashtags.",
      source: "https://docs.x.com/x-for-websites/post-button/guides/web-intent",
      warning:
        countFor([words, url].filter(Boolean).join(" "), "x") > X
          ? `Longer than ${X} characters, so the visitor has to shorten it.`
          : undefined,
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      link: `https://www.linkedin.com/sharing/share-offsite/?${query({ url })}`,
      fills: only,
    },
    {
      id: "telegram",
      name: "Telegram",
      link: `https://t.me/share/url?${query({ url, text: words })}`,
      fills: "Link, text and hashtags. The visitor picks a chat.",
      source: "https://core.telegram.org/widgets/share",
    },
    {
      id: "threads",
      name: "Threads",
      link: `https://www.threads.com/intent/post?${query({ text: words, url })}`,
      fills: "Text, hashtags and link.",
      source:
        "https://developers.facebook.com/docs/threads/threads-web-intents/",
    },
    {
      id: "bluesky",
      name: "Bluesky",
      link: `https://bsky.app/intent/compose?${query({ text: all })}`,
      fills: "Text, hashtags and link.",
      source: "https://docs.bsky.app/docs/advanced-guides/intent-links",
      warning:
        countFor(all, "graphemes") > BLUESKY
          ? `Longer than ${BLUESKY} characters, so the visitor has to shorten it.`
          : undefined,
    },
    {
      id: "reddit",
      name: "Reddit",
      link: `https://www.reddit.com/submit?${query({ url, title: text })}`,
      fills: "Link, and your text as the title. The visitor picks a community.",
    },
    {
      id: "pinterest",
      name: "Pinterest",
      link: `https://www.pinterest.com/pin/create/button/?${query({ url, media: image, description: words })}`,
      fills: "Link, picture and description.",
      source: "https://developers.pinterest.com/docs/web-features/buttons/",
      warning: image ? undefined : "Add the address of a picture for this one.",
    },
    {
      id: "email",
      name: "Email",
      link: `mailto:?${query({ subject: text, body: [text, url].filter(Boolean).join("\r\n\r\n") })}`,
      fills: "Subject and message. The visitor adds the address.",
    },
  ];
};

/** Writes plain HTML links for a website, without scripts. */
export const shareHtml = (links: readonly ShareLink[]): string =>
  links
    .map(({ id, name, link }) => {
      const address = link.replace(/&/g, "&amp;");
      return id === "email"
        ? `<a href="${address}">Share by email</a>`
        : `<a href="${address}" target="_blank" rel="noopener">Share on ${name}</a>`;
    })
    .join("\n");
