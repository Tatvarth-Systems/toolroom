import { CalendarDays } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "add-name-and-date-to-photo",
  name: "Add Name and Date to Photo",
  seoTitle: "Add Name and Date to Photo Online, for Forms and IDs",
  description:
    "Write a name and date on a white strip below a passport photo, in the size your form needs. Free, no app to install, and the photo stays on your device.",
  tagline: "Put your name and the date of the photo on a neat white strip.",
  category: "image",
  group: "forms",
  audiences: ["students", "educators", "job-seekers"],
  keywords: [
    "add name and date to photo",
    "photo with name and date",
    "name and dop on photo",
    "passport photo with name",
    "write date on photo",
    "date of photo for exam form",
  ],
  icon: CalendarDays,
  related: [
    "exam-photo-resizer",
    "passport-photo-maker",
    "join-photo-and-signature",
    "compress-image-to-size",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
