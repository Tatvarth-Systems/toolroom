import { UserRoundX } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "remove-background",
  name: "Remove Background",
  seoTitle: "Remove Background from Photos of People, No Upload",
  description:
    "Cut people out of photos and make the background see-through, white, colored or blurred. AI that runs on your own device: free, no upload and no sign-up.",
  tagline: "Cut people out of photos, right on your own device.",
  category: "image",
  group: "edit",
  audiences: ["marketers", "small-business", "designers", "students"],
  keywords: [
    "remove background",
    "background remover",
    "remove background from photo",
    "white background photo",
    "blur photo background",
    "cut out person from photo",
    "change photo background color",
    "background remover without upload",
  ],
  icon: UserRoundX,
  related: [
    "transparent-background-maker",
    "passport-photo-maker",
    "circle-crop",
    "photo-editor",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "beta",
  featured: true,
});
