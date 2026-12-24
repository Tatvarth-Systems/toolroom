import { Combine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "audio-joiner",
  name: "Audio Joiner",
  seoTitle: "Audio Joiner: Merge MP3 Files into One",
  description:
    "Join MP3, M4A, WAV and voice notes into one file. Set the order, add silence or blend songs into each other, and make all equally loud. No upload.",
  tagline: "Join several recordings or songs into one file.",
  category: "media",
  group: "audio",
  audiences: ["students", "educators", "writers", "marketers"],
  keywords: [
    "audio joiner",
    "merge mp3 files",
    "combine audio files",
    "join audio",
    "mp3 merger",
    "merge voice notes",
    "crossfade songs",
    "combine voice recordings",
  ],
  icon: Combine,
  related: [
    "audio-trimmer",
    "audio-volume-changer",
    "silence-remover",
    "audio-converter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
