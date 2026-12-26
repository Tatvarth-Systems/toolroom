import { Scissors } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "silence-remover",
  name: "Silence Remover",
  seoTitle: "Silence Remover: Cut Pauses from Audio Free",
  description:
    "Find the pauses in a recording and shorten them all at once. See each cut on the waveform, hear the result first and save as MP3. No upload needed.",
  tagline: "Shorten all pauses in a recording at once.",
  category: "media",
  group: "audio",
  audiences: ["writers", "educators", "students", "marketers"],
  keywords: [
    "silence remover",
    "remove silence from audio",
    "remove pauses from recording",
    "truncate silence",
    "cut silence mp3",
    "shorten podcast pauses",
    "remove dead air",
    "auto cut silence",
  ],
  icon: Scissors,
  related: [
    "audio-trimmer",
    "background-noise-remover",
    "audio-joiner",
    "audio-volume-changer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
