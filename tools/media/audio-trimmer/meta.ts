import { AudioLines } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "audio-trimmer",
  name: "Audio Trimmer",
  seoTitle: "Audio Trimmer: Cut MP3 and Voice Recordings",
  description:
    "Cut MP3, M4A, WAV and other audio on a waveform. Keep a part or take one out, add fades, listen first and save as MP3. It all runs in your browser.",
  tagline: "Cut a recording on its waveform, with fades, and save it as MP3.",
  category: "media",
  group: "audio",
  audiences: ["students", "educators", "writers", "marketers"],
  keywords: [
    "audio trimmer",
    "mp3 cutter",
    "cut audio online",
    "trim mp3",
    "cut song",
    "remove part of audio",
    "fade in fade out",
    "shorten voice recording",
    "m4a cutter",
  ],
  icon: AudioLines,
  related: [
    "audio-joiner",
    "silence-remover",
    "audio-volume-changer",
    "audio-converter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
  featured: true,
});
