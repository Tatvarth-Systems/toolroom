import { Volume2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "speaker-test",
  name: "Speaker Test",
  seoTitle: "Speaker Test: Left, Right and Sound Check Online",
  description:
    "Check that left and right are correct, that both speakers are wired the same way and how deep and high they play. For headphones, laptops and phones.",
  tagline: "Check left, right, wiring and range of your speakers.",
  category: "device-tests",
  group: "screen-and-sound",
  audiences: ["educators", "students", "small-business"],
  keywords: [
    "speaker test",
    "left right speaker test",
    "headphone test",
    "sound test",
    "stereo test",
    "audio test online",
    "speaker phase test",
    "bass test",
    "earphone left right check",
  ],
  icon: Volume2,
  related: ["microphone-test", "tone-generator", "screen-tester"],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
