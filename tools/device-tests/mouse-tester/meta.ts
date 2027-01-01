import { Mouse } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "mouse-tester",
  name: "Mouse Tester",
  seoTitle: "Mouse Tester: Buttons, Wheel and Double Click Test",
  description:
    "Check all mouse buttons and the wheel, find a switch that double clicks by itself and measure how often your mouse reports its place. Free, no download.",
  tagline: "Test buttons, wheel, double clicks and report rate.",
  category: "device-tests",
  group: "keyboard-and-mouse",
  audiences: ["students", "small-business", "developers"],
  keywords: [
    "mouse tester",
    "mouse test online",
    "double click test",
    "mouse button test",
    "scroll wheel test",
    "mouse polling rate test",
    "mouse hz test",
    "mouse double clicking problem",
  ],
  icon: Mouse,
  related: ["keyboard-tester", "screen-tester", "typing-test"],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
