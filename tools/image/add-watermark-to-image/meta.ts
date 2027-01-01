import { Stamp } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "add-watermark-to-image",
  name: "Add Watermark to Image",
  seoTitle: "Add Watermark to Photos: Text or Logo, Many at Once",
  description:
    "Put your name or logo on one photo or a whole batch. Choose place, size, strength and angle, or repeat it all over. Free, and photos stay on your device.",
  tagline: "Sign your photos with a name or logo, one or a hundred.",
  category: "image",
  group: "edit",
  audiences: ["small-business", "marketers", "designers", "writers"],
  keywords: [
    "add watermark to image",
    "watermark photos",
    "add logo to photo",
    "batch watermark",
    "copyright watermark",
    "watermark maker",
    "put logo on picture",
    "protect photos online",
  ],
  icon: Stamp,
  related: [
    "add-text-to-image",
    "id-card-watermark",
    "add-watermark-to-pdf",
    "image-resizer",
    "add-watermark-to-video",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
  featured: true,
});
