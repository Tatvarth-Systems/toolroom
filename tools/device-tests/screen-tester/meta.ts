import { MonitorCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "screen-tester",
  name: "Screen Tester",
  seoTitle: "Screen Tester: Dead Pixel, Backlight and Touch Test",
  description:
    "Find dead pixels, backlight bleed, burn-in and ghosting with full-screen pictures, test the touch screen and see the refresh rate. Works on phones too.",
  tagline: "Find dead pixels, light patches and touch faults.",
  category: "device-tests",
  group: "screen-and-sound",
  audiences: ["designers", "students", "small-business"],
  keywords: [
    "dead pixel test",
    "screen test",
    "monitor test",
    "lcd test",
    "backlight bleed test",
    "touch screen test",
    "burn in test",
    "ghosting test",
    "refresh rate test",
    "second hand laptop check",
  ],
  icon: MonitorCheck,
  related: ["speaker-test", "keyboard-tester", "contrast-checker"],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
