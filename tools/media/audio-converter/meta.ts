import { FileAudio } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "audio-converter",
  name: "Audio Converter",
  seoTitle: "Audio Converter: MP3, M4A, WAV, FLAC and Opus",
  description:
    "Convert audio to MP3, M4A, WAV, FLAC or Opus in your browser, many files at once. Choose quality, sample rate and mono, and keep title and cover.",
  tagline: "Turn songs, recordings and voice notes into the format you need.",
  category: "media",
  group: "convert",
  audiences: ["students", "educators", "writers", "small-business"],
  keywords: [
    "audio converter",
    "m4a to mp3",
    "wav to mp3",
    "flac to mp3",
    "ogg to mp3",
    "opus to mp3",
    "mp3 to wav",
    "convert audio online",
    "voice memo to mp3",
  ],
  icon: FileAudio,
  related: [
    "video-to-mp3",
    "audio-trimmer",
    "video-converter",
    "file-metadata-viewer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
  featured: true,
});
