import { Link2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "url-encoder",
  name: "URL Encoder and Decoder",
  seoTitle: "URL Encode and Decode Online (Percent-Encoding)",
  description:
    "Percent-encode text for a URL or decode %20-style links back to readable text. Spots double encoding and broken codes. Runs in your browser.",
  tagline:
    "Encode text for links and query strings, or make a messy URL readable again.",
  category: "developer",
  group: "encoders",
  audiences: ["developers", "marketers"],
  keywords: [
    "url encode",
    "url decode",
    "url encoder",
    "url decoder",
    "percent encoding",
    "encodeuricomponent online",
    "decode url",
    "%20 in url",
  ],
  icon: Link2,
  related: ["base64-encoder", "html-entity-encoder", "string-escaper"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
