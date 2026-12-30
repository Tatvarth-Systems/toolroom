import { SquareScissors } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "redact-pdf",
  name: "Redact PDF",
  seoTitle: "Redact PDF Online: Black Out Text for Good",
  description:
    "Black out names, numbers and photos in a PDF so that nothing is left below the boxes. Finds PAN, Aadhaar, phone and card numbers. No upload.",
  tagline: "Take words and pictures out of a PDF, not just out of sight.",
  category: "pdf",
  group: "security",
  audiences: ["small-business", "finance", "writers", "hr-teams"],
  keywords: [
    "redact pdf",
    "black out text in pdf",
    "redact pdf online free",
    "hide text in pdf",
    "remove sensitive information from pdf",
    "censor pdf",
    "redact aadhaar in pdf",
    "pdf redaction tool",
  ],
  icon: SquareScissors,
  related: [
    "pdf-metadata-editor",
    "text-redactor",
    "aadhaar-masking",
    "pdf-editor",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
