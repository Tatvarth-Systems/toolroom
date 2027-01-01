import { Phone } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "phone-number-formatter",
  name: "Phone Number Formatter",
  seoTitle: "Phone Number Formatter: Convert a List to E.164",
  description:
    "Clean a whole list of phone numbers at once. Add country codes, convert to E.164 or +1 and +44 style, find invalid and repeated numbers. Nothing is uploaded.",
  tagline: "Add country codes and tidy a whole list of phone numbers.",
  category: "data",
  group: "cleanup",
  audiences: ["marketers", "small-business", "data-analysts"],
  keywords: [
    "phone number formatter",
    "e.164 converter",
    "add country code to phone numbers",
    "bulk phone number validator",
    "format phone numbers in csv",
    "convert phone numbers to international format",
    "add +1 to phone numbers",
    "clean phone number list",
    "whatsapp number format",
    "remove duplicate phone numbers",
  ],
  icon: Phone,
  related: [
    "csv-to-vcf",
    "csv-cleaner",
    "remove-duplicate-rows",
    "whatsapp-link-generator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
});
