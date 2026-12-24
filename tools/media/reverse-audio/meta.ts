import { Undo2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "reverse-audio",
  name: "Reverse Audio",
  seoTitle: "Reverse Audio: Play MP3 or Voice Backwards",
  description:
    "Play a song, a voice or just one word backwards and save it as MP3 or WAV. Mark a part on the waveform or turn the whole recording. No upload.",
  tagline: "Turn a recording, or a part of it, backwards.",
  category: "media",
  group: "audio",
  audiences: ["students", "educators", "marketers", "writers"],
  keywords: [
    "reverse audio",
    "play audio backwards",
    "reverse mp3",
    "backwards audio",
    "reverse voice",
    "reverse song",
    "audio reverser",
    "play song backwards",
  ],
  icon: Undo2,
  related: [
    "pitch-changer",
    "audio-trimmer",
    "audio-joiner",
    "audio-speed-changer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
