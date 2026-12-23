import { Rows3 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "combine-images",
  name: "Combine Images",
  seoTitle: "Combine Images into One: Side by Side or Long Screenshot",
  description:
    "Put pictures side by side or below each other as one image. Joins scrolled screenshots and cuts out what repeats. Free, in your browser, with no upload.",
  tagline: "Join pictures and scrolled screenshots into one image.",
  category: "image",
  group: "combine",
  audiences: ["developers", "students", "marketers", "small-business"],
  keywords: [
    "combine images",
    "merge images",
    "join photos side by side",
    "stitch screenshots",
    "long screenshot",
    "put two pictures together",
    "merge photos vertically",
    "scrolling screenshot",
  ],
  icon: Rows3,
  related: [
    "collage-maker",
    "images-to-pdf",
    "image-splitter",
    "join-photo-and-signature",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
