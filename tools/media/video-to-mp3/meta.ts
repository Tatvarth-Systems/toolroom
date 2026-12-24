import { Music } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "video-to-mp3",
  name: "Video to MP3",
  seoTitle: "Video to MP3: Get the Sound out of MP4 and MOV",
  description:
    "Take the sound out of MP4, MOV, WebM and MKV videos as MP3, WAV or the untouched original. Several videos at once, in your browser, with no upload.",
  tagline: "Save the sound of a video as an audio file.",
  category: "media",
  group: "convert",
  audiences: ["students", "educators", "writers", "marketers"],
  keywords: [
    "video to mp3",
    "mp4 to mp3",
    "extract audio from video",
    "mov to mp3",
    "get sound from video",
    "video to wav",
    "rip audio from mp4",
    "lecture video to audio",
  ],
  icon: Music,
  related: [
    "audio-trimmer",
    "audio-converter",
    "video-converter",
    "video-trimmer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
