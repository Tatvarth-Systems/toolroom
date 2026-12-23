import { Presentation } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "compress-powerpoint",
  name: "Compress PowerPoint",
  seoTitle: "Compress PowerPoint Online: Make PPTX Files Smaller",
  description:
    "Make a PowerPoint file smaller for email or upload. Fits pictures to the size they are shown at and leaves text and animations alone. No upload.",
  tagline: "Presentation too large to send? Shrink its pictures.",
  category: "files",
  group: "office",
  audiences: ["students", "educators"],
  keywords: [
    "compress powerpoint",
    "compress pptx",
    "reduce powerpoint file size",
    "powerpoint too large to email",
    "make ppt smaller",
    "shrink powerpoint",
    "pptx compressor",
    "reduce ppt size online",
  ],
  icon: Presentation,
  related: [
    "compress-word-document",
    "extract-images-from-office-files",
    "compress-pdf",
    "zip-splitter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
