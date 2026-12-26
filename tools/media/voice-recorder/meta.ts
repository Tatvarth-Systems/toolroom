import { Mic } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "voice-recorder",
  name: "Voice Recorder",
  seoTitle: "Voice Recorder Online: Record and Save as MP3",
  description:
    "Record your voice or an instrument with the microphone and save it as MP3, M4A, WAV or FLAC. Pause, go on, keep several takes. No app, no upload.",
  tagline: "Record your microphone and save it as MP3, WAV or M4A.",
  category: "media",
  group: "record",
  audiences: ["writers", "students", "educators", "marketers"],
  keywords: [
    "voice recorder",
    "online voice recorder",
    "record audio online",
    "record voice as mp3",
    "sound recorder",
    "microphone recorder",
    "record voice memo",
    "dictaphone online",
    "audio recorder",
  ],
  icon: Mic,
  related: [
    "audio-to-text",
    "microphone-test",
    "background-noise-remover",
    "audio-trimmer",
    "silence-remover",
  ],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  status: "stable",
});
