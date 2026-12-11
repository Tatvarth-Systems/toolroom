import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site-config";

/** Provides browser metadata (name, description, colors); icons are added with the brand assets. */
const manifest = (): MetadataRoute.Manifest => ({
  name: siteConfig.name,
  short_name: siteConfig.name,
  description: siteConfig.description,
  start_url: "/",
  display: "browser",
  background_color: siteConfig.themeColor.light,
  theme_color: siteConfig.themeColor.light,
});

export default manifest;
