import { BookUser } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "passport-photo-maker",
  name: "Passport Photo Maker",
  seoTitle: "Passport Photo Maker: Exact Size, Head Guide, Print Sheet",
  description:
    "Crop a photo to passport or visa size for India, the US, UK and more, with a guide for the head and a sheet to print. Your photo stays on your device.",
  tagline: "Cut a photo to passport size, check the head, print a full sheet.",
  category: "image",
  group: "forms",
  audiences: ["students", "small-business", "job-seekers"],
  keywords: [
    "passport photo maker",
    "passport size photo",
    "passport photo 35x45",
    "2x2 photo maker",
    "visa photo size",
    "passport photo print 4x6",
    "passport photo online free",
  ],
  icon: BookUser,
  related: [
    "exam-photo-resizer",
    "add-name-and-date-to-photo",
    "print-size-calculator",
    "id-card-front-and-back",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
