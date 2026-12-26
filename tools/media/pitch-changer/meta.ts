import { Music } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pitch-changer",
  name: "Pitch Changer",
  seoTitle: "Pitch Changer: Transpose Songs, Same Speed",
  description:
    "Move a song to another key or make a voice deeper or higher without changing the speed. In half steps and cents, with a quick listen first. No upload.",
  tagline: "Make a song or voice higher or deeper at the same speed.",
  category: "media",
  group: "audio",
  audiences: ["educators", "students", "writers"],
  keywords: [
    "pitch changer",
    "change key of song",
    "transpose audio",
    "pitch shifter online",
    "change pitch of mp3",
    "make voice deeper",
    "440 to 432 hz converter",
    "change song key without changing speed",
  ],
  icon: Music,
  related: [
    "audio-speed-changer",
    "reverse-audio",
    "audio-trimmer",
    "audio-volume-changer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
