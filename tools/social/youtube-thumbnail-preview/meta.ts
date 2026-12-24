import { MonitorPlay } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "youtube-thumbnail-preview",
  name: "YouTube Thumbnail Preview",
  seoTitle: "YouTube Thumbnail Preview: Compare Up to Three Designs",
  description:
    "Preview your YouTube thumbnail and title at the sizes viewers see, in light and dark. Compare three versions side by side before you upload. No sign-up.",
  tagline: "Your thumbnail and title as small as viewers will see them.",
  category: "social",
  group: "previews",
  audiences: ["marketers", "designers", "educators"],
  keywords: [
    "youtube thumbnail preview",
    "youtube thumbnail tester",
    "thumbnail checker",
    "compare youtube thumbnails",
    "youtube title preview",
    "thumbnail size checker",
    "youtube thumbnail dark mode",
    "thumbnail a/b preview",
    "test youtube thumbnail",
  ],
  icon: MonitorPlay,
  related: [
    "youtube-chapters-generator",
    "social-image-size-guide",
    "youtube-link-generator",
    "youtube-thumbnail-maker",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
