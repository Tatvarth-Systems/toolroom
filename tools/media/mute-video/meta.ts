import { VolumeX } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "mute-video",
  name: "Mute Video",
  seoTitle: "Mute Video: Remove Sound or Bleep Out a Part",
  description:
    "Remove the sound from a video in seconds, or silence and bleep single words. The picture stays untouched. In your browser, without an upload.",
  tagline: "Take the sound out of a video, or silence just a few words.",
  category: "media",
  group: "video",
  audiences: ["marketers", "educators", "small-business", "students"],
  keywords: [
    "mute video",
    "remove audio from video",
    "remove sound from video",
    "video without sound",
    "bleep out words in video",
    "silence part of a video",
    "censor audio in video",
    "mute mp4",
  ],
  icon: VolumeX,
  related: [
    "video-trimmer",
    "video-to-mp3",
    "video-speed-changer",
    "audio-trimmer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
