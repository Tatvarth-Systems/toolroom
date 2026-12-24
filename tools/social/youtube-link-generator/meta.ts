import { CirclePlay } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "youtube-link-generator",
  name: "YouTube Link Generator",
  seoTitle: "YouTube Link Generator: Start Time, Embed, Subscribe",
  description:
    "Turn a YouTube address into a link that starts at the right second, a subscribe link, or embed code with captions, loop and an end time. Free, no sign-up.",
  tagline:
    "Links that start at the right second, embed code and subscribe links.",
  category: "social",
  group: "links",
  audiences: ["marketers", "educators", "developers"],
  keywords: [
    "youtube link generator",
    "youtube timestamp link",
    "youtube link with start time",
    "youtube embed code generator",
    "youtube subscribe link generator",
    "youtube shorts to normal video",
    "youtube nocookie embed",
    "sub_confirmation link",
    "loop youtube embed",
  ],
  icon: CirclePlay,
  related: [
    "youtube-chapters-generator",
    "qr-code-generator",
    "share-link-generator",
    "utm-builder",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
