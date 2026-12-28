import { FileBadge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "experience-letter-generator",
  name: "Experience Letter Generator",
  seoTitle: "Experience and Relieving Letter Generator, Word and PDF",
  description:
    "Write an experience certificate, a relieving letter or both in one. Works out the length of service and checks the dates. Save as Word or PDF, free.",
  tagline: "Write experience and relieving letters in two minutes.",
  category: "office",
  group: "letters-and-certificates",
  audiences: ["hr-teams", "small-business"],
  keywords: [
    "experience letter format",
    "relieving letter format",
    "experience certificate generator",
    "relieving letter generator",
    "experience letter format in word",
    "work experience certificate",
    "employment certificate",
    "relieving and experience letter",
  ],
  icon: FileBadge,
  related: [
    "offer-letter-generator",
    "gratuity-calculator",
    "salary-slip-generator",
    "certificate-maker",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
