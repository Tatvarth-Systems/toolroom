import { ImageDown } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-color-extractor",
  name: "Image Color Extractor",
  seoTitle: "Extract Colors from an Image: HEX Codes and Palette",
  description:
    "Get the main colors of any photo or logo as HEX codes, or click a spot to pick its exact color. The image stays in your browser. No upload.",
  tagline: "Turn a photo or logo into a palette, or pick one exact pixel.",
  category: "design",
  group: "color",
  audiences: ["designers", "marketers", "small-business", "developers"],
  keywords: [
    "image color extractor",
    "extract colors from image",
    "color picker from image",
    "colour picker from image",
    "get hex code from image",
    "palette from image",
    "find color in photo",
    "logo color finder",
  ],
  icon: ImageDown,
  related: [
    "palette-generator",
    "color-converter",
    "color-blindness-simulator",
    "transparent-background-maker",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
