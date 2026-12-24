import { Unlink } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "tracking-link-cleaner",
  name: "Tracking Link Cleaner",
  seoTitle: "Remove Tracking from Links: utm, fbclid, si and More",
  description:
    "Paste links or a whole message and get them back without tracking codes. Goes straight past Facebook, Google and Outlook redirect links. No upload.",
  tagline: "Shorten long links by taking the tracking out, many at once.",
  category: "security",
  group: "privacy",
  audiences: ["marketers", "writers"],
  keywords: [
    "remove tracking from link",
    "link cleaner",
    "url cleaner",
    "clean url",
    "remove fbclid",
    "remove utm from url",
    "safelinks decoder",
    "remove si from youtube link",
    "amazon link cleaner",
    "bulk url cleaner",
  ],
  icon: Unlink,
  related: [
    "utm-builder",
    "url-parser",
    "url-extractor",
    "text-redactor",
    "image-metadata-remover",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-24",
  status: "stable",
});
