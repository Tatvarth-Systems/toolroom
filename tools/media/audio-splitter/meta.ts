import { ScissorsLineDashed } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "audio-splitter",
  name: "Audio Splitter",
  seoTitle: "Audio Splitter: Cut MP3 into Parts or Tracks",
  description:
    "Split a long recording into tracks at its pauses, into equal parts, by minutes or at your own marks. Save all parts as MP3 in one ZIP. No upload.",
  tagline: "Cut a long recording into tracks, chapters or equal parts.",
  category: "media",
  group: "audio",
  audiences: ["educators", "students", "writers"],
  keywords: [
    "audio splitter",
    "split mp3",
    "split audio into parts",
    "split audio by silence",
    "cut mp3 into tracks",
    "split audiobook into chapters",
    "divide audio file",
    "split long recording",
  ],
  icon: ScissorsLineDashed,
  related: [
    "audio-trimmer",
    "audio-joiner",
    "mp3-tag-editor",
    "silence-remover",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
