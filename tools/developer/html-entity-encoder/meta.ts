import { Ampersand } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "html-entity-encoder",
  name: "HTML Entity Encoder and Decoder",
  seoTitle: "HTML Entity Encoder and Decoder: Escape HTML Online",
  description:
    "Escape HTML so code shows as text, or turn &amp;, &#39; and &nbsp; back into characters. Named, decimal and hex entities, converted in your browser.",
  tagline:
    "Escape HTML so it displays as text, or turn entities back into characters.",
  category: "developer",
  group: "encoders",
  audiences: ["developers", "writers"],
  keywords: [
    "html entity encoder",
    "html entity decoder",
    "html escape",
    "html unescape",
    "html encode",
    "html decode",
    "html special characters",
    "&amp; decode",
  ],
  icon: Ampersand,
  related: ["url-encoder", "string-escaper"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
