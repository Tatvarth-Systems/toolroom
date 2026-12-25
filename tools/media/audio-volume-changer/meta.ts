import { Volume2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "audio-volume-changer",
  name: "Audio Volume Changer",
  seoTitle: "Audio Volume Changer: Make MP3 Louder Free",
  description:
    "Make quiet audio louder without distortion, or bring many files to the same LUFS level. Works for MP3, M4A, WAV and more, several at once, no upload.",
  tagline: "Make audio louder, quieter or equally loud across files.",
  category: "media",
  group: "audio",
  audiences: ["educators", "writers", "students", "marketers"],
  keywords: [
    "increase mp3 volume",
    "make audio louder",
    "mp3 volume booster",
    "audio volume changer",
    "normalize audio",
    "lufs normalizer",
    "mp3 louder",
    "loudness normalization",
  ],
  icon: Volume2,
  related: [
    "audio-joiner",
    "audio-trimmer",
    "background-noise-remover",
    "silence-remover",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
