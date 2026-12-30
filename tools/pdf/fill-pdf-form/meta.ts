import { TextCursorInput } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "fill-pdf-form",
  name: "Fill PDF Form",
  seoTitle: "Fill PDF Form Online: Type Into PDF Fields Free",
  description:
    "Fill in PDF forms in your browser: text, lists, ticks and boxes for single letters. Save the form open for changes or locked. Nothing is uploaded.",
  tagline: "Type into the fields of a PDF form and save it, open or locked.",
  category: "pdf",
  group: "edit",
  audiences: ["students", "small-business", "finance", "job-seekers"],
  keywords: [
    "fill pdf form",
    "fill pdf form online",
    "fillable pdf",
    "pdf form filler",
    "type in pdf form",
    "complete pdf form",
    "flatten pdf form",
  ],
  icon: TextCursorInput,
  related: ["sign-pdf", "pdf-editor", "merge-pdf", "flatten-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
