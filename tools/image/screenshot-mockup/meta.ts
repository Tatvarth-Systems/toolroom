import { AppWindow } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "screenshot-mockup",
  name: "Screenshot Mockup",
  seoTitle: "Screenshot Mockup: Browser, Phone and Laptop Frames",
  description:
    "Put a screenshot into a browser window, phone, tablet or laptop on a colorful background. Set shape, shadow and space. Free, nothing uploaded, no sign-up.",
  tagline: "Show screenshots in a browser, phone or laptop.",
  category: "image",
  group: "effects",
  audiences: ["developers", "designers", "marketers", "small-business"],
  keywords: [
    "screenshot mockup",
    "browser mockup",
    "phone mockup",
    "laptop mockup",
    "beautiful screenshots",
    "screenshot background",
    "app screenshot frame",
    "device frame generator",
  ],
  icon: AppWindow,
  related: [
    "screenshot-annotator",
    "blur-image",
    "combine-images",
    "image-compressor",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
