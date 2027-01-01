import { TextSelect } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "text-redactor",
  name: "Text Redactor",
  seoTitle: "Redact Text: Hide Names, Phones, PAN and Aadhaar",
  description:
    "Hide names, phone numbers, Aadhaar, PAN and bank details in a text before you share it or paste it into an AI chat. Then put them back into the answer.",
  tagline:
    "Take personal details out of a text, and put them back into the reply.",
  category: "security",
  group: "privacy",
  audiences: ["writers", "educators", "small-business", "hr-teams"],
  keywords: [
    "redact text",
    "text redactor",
    "remove personal information from text",
    "anonymize text",
    "anonymize text for chatgpt",
    "pii redactor",
    "hide names in text",
    "mask phone numbers in text",
    "redact pan and aadhaar",
  ],
  icon: TextSelect,
  related: [
    "secret-redactor",
    "blur-image",
    "aadhaar-masking",
    "text-encryption",
    "redact-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
});
