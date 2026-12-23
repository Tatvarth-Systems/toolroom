import { Smartphone } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "app-icon-generator",
  name: "App Icon Generator",
  seoTitle: "App Icon Generator for iOS, Android and Web Apps",
  description:
    "Turn one logo into app icons for iPhone, Android and web apps. Preview round and square masks, stay inside the safe zone and save it all as one ZIP.",
  tagline: "One logo in, all icon sizes out.",
  category: "design",
  group: "svg-and-icons",
  audiences: ["designers", "developers"],
  keywords: [
    "app icon generator",
    "ios app icon",
    "android adaptive icon",
    "maskable icon",
    "pwa icon generator",
    "app icon sizes",
    "ic_launcher",
    "play store icon",
    "appiconset",
  ],
  icon: Smartphone,
  related: [
    "favicon-generator",
    "svg-to-png",
    "color-scale-generator",
    "svg-optimizer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
