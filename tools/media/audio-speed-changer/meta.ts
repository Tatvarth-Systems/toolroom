import { Gauge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "audio-speed-changer",
  name: "Audio Speed Changer",
  seoTitle: "Audio Speed Changer: Slow Down or Speed Up MP3",
  description:
    "Slow down a song to practice, or speed up a lecture, with the pitch kept or not. Hear the new speed at once and save it as MP3. Runs in your browser.",
  tagline: "Play a recording faster or slower for good, with natural pitch.",
  category: "media",
  group: "audio",
  audiences: ["students", "educators", "writers"],
  keywords: [
    "audio speed changer",
    "slow down mp3",
    "speed up audio",
    "slow down song without changing pitch",
    "change audio tempo",
    "mp3 speed changer",
    "slowed audio",
    "speed up lecture",
  ],
  icon: Gauge,
  related: [
    "pitch-changer",
    "silence-remover",
    "video-speed-changer",
    "audio-trimmer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-30",
  status: "stable",
});
