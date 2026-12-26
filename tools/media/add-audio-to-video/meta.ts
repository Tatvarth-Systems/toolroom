import { AudioLines } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "add-audio-to-video",
  name: "Add Audio to Video",
  seoTitle: "Add Audio to Video: Music or Voice, Free Online",
  description:
    "Add music or a voice recording to a video, below its own sound or in place of it. Set loudness, start and fade while you listen. The picture stays untouched.",
  tagline: "Put music or a voice under a video, or replace its sound.",
  category: "media",
  group: "video",
  audiences: ["marketers", "educators", "small-business", "students"],
  keywords: [
    "add audio to video",
    "add music to video",
    "put music on video",
    "replace audio in video",
    "add voice over to video",
    "add background music to video",
    "add mp3 to mp4",
    "change sound of video",
  ],
  icon: AudioLines,
  related: [
    "mute-video",
    "audio-trimmer",
    "audio-volume-changer",
    "merge-videos",
    "add-watermark-to-video",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
