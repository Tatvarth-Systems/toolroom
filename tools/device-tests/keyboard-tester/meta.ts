import { Keyboard } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "keyboard-tester",
  name: "Keyboard Tester",
  seoTitle: "Keyboard Tester: Check Every Key Online",
  description:
    "Press each key and see at once which ones work, which stick and which type twice. For laptops, Macs and full-size keyboards. Nothing you type is kept.",
  tagline: "See which keys work, stick or type twice.",
  category: "device-tests",
  group: "keyboard-and-mouse",
  audiences: ["students", "small-business", "developers"],
  keywords: [
    "keyboard tester",
    "keyboard test online",
    "key tester",
    "laptop keyboard check",
    "keyboard not working test",
    "keyboard ghosting test",
    "n key rollover test",
    "mac keyboard test",
    "check keyboard keys",
  ],
  icon: Keyboard,
  related: ["mouse-tester", "typing-test", "screen-tester", "microphone-test"],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
