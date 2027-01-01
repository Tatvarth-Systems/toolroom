import { Scaling } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "video-resizer",
  name: "Video Resizer",
  seoTitle: "Video Resizer: Change Resolution or Fit 9:16 and 1:1",
  description:
    "Resize a video to 1080p, 720p or your own pixels, or fit it into 9:16, 4:5 or 1:1 with blurred sides or bars. In your browser, without a watermark.",
  tagline: "Change the pixels of a video, or fit it into another shape.",
  category: "media",
  group: "video",
  audiences: ["marketers", "small-business", "educators", "designers"],
  keywords: [
    "video resizer",
    "resize video",
    "change video resolution",
    "landscape to portrait video",
    "video to 9:16",
    "4k to 1080p",
    "square video",
    "blurred background video",
  ],
  icon: Scaling,
  related: [
    "video-cropper",
    "video-compressor",
    "social-image-size-guide",
    "safe-zone-checker",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-30",
  status: "stable",
});
