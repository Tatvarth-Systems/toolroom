import { AtSign } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "email-extractor",
  name: "Email Extractor",
  seoTitle: "Email Extractor: Pull Email Addresses Out of Any Text",
  description:
    "Extract every email address from text, emails, web pages or files, remove duplicates, filter by domain and download as CSV. Private, in your browser.",
  tagline:
    "Pull every email address out of text, a page or a file, without duplicates.",
  category: "text",
  group: "extractors",
  audiences: ["marketers", "small-business", "data-analysts", "developers"],
  keywords: [
    "email extractor",
    "extract email addresses from text",
    "email address extractor",
    "find emails in text",
    "email list extractor",
    "extract emails from csv",
    "get emails from web page",
    "email grabber",
  ],
  icon: AtSign,
  related: [
    "url-extractor",
    "remove-duplicate-lines",
    "list-converter",
    "mbox-viewer",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
