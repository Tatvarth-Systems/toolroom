import { LayoutDashboard } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "instagram-feed-planner",
  name: "Instagram Feed Planner",
  seoTitle: "Instagram Feed Planner: Preview Your Grid, No Login",
  description:
    "Arrange your next Instagram posts by dragging and see how the profile grid will look. No account and no upload. Save the plan or files in posting order.",
  tagline:
    "Drag your next posts into order and see the profile before it exists.",
  category: "social",
  group: "images",
  audiences: ["marketers", "small-business", "designers"],
  keywords: [
    "instagram feed planner",
    "instagram grid planner",
    "instagram feed preview",
    "plan instagram feed",
    "instagram layout planner",
    "preview instagram grid",
    "instagram planner without login",
    "visual feed planner",
  ],
  icon: LayoutDashboard,
  related: [
    "instagram-grid-maker",
    "social-image-resizer",
    "instagram-caption-formatter",
    "social-image-size-guide",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
