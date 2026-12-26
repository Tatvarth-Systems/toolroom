import { BellRing } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "ringtone-maker",
  name: "Ringtone Maker",
  seoTitle: "Ringtone Maker for iPhone (M4R) and Android",
  description:
    "Turn a song into a ringtone: find the loudest part, add fades, make it loud and save it as M4R or M4A for iPhone or as MP3 for Android. No app needed.",
  tagline:
    "Cut the best seconds of a song into a ringtone for iPhone or Android.",
  category: "media",
  group: "audio",
  audiences: ["students", "marketers"],
  keywords: [
    "ringtone maker",
    "make ringtone from mp3",
    "mp3 to m4r",
    "iphone ringtone maker",
    "m4r converter",
    "custom ringtone",
    "cut song for ringtone",
    "android ringtone maker",
    "notification sound maker",
  ],
  icon: BellRing,
  related: [
    "audio-trimmer",
    "audio-volume-changer",
    "video-to-mp3",
    "audio-converter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
