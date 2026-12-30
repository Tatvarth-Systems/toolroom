import { FileUser } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "split-pdf-by-text",
  name: "Split PDF by Text",
  seoTitle: "Split PDF by Text: One File per Employee or Invoice",
  description:
    "Split one big PDF into a file for each employee, invoice or order, and name every file after the text on its pages. Runs in your browser, no upload.",
  tagline: "One file per person or invoice, named from the page.",
  category: "pdf",
  group: "organize",
  audiences: [
    "finance",
    "small-business",
    "educators",
    "data-analysts",
    "hr-teams",
  ],
  keywords: [
    "split pdf by text",
    "split pdf by content",
    "split payslips pdf",
    "split invoices pdf",
    "split pdf and rename",
    "split pdf by employee id",
    "rename pdf from content",
  ],
  icon: FileUser,
  related: ["split-pdf", "ocr-pdf", "extract-pdf-pages", "protect-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
