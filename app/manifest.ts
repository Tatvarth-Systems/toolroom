import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site-config";

/** Provides browser metadata: name, description, colors and icons. */
const manifest = (): MetadataRoute.Manifest => ({
  name: siteConfig.name,
  short_name: siteConfig.name,
  description: siteConfig.description,
  start_url: "/",
  display: "browser",
  background_color: siteConfig.themeColor.light,
  theme_color: siteConfig.themeColor.light,
  icons: [
    { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
  ],
});

export default manifest;
