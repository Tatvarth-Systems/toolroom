import { Webcam } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "webcam-recorder",
  name: "Webcam Recorder",
  seoTitle: "Webcam Recorder: Record Video or Take Photos",
  description:
    "Record yourself with your webcam or phone camera, or take photos with a timer. Up to 4K, saved as MP4 or WebM and JPG. No app and no upload.",
  tagline: "Record videos and take photos with your camera, without an app.",
  category: "media",
  group: "record",
  audiences: ["educators", "marketers", "students"],
  keywords: [
    "webcam recorder",
    "record video from webcam",
    "online camera",
    "take photo with webcam",
    "webcam photo",
    "record myself online",
    "video recorder online",
    "webcam test",
    "selfie with timer",
  ],
  icon: Webcam,
  related: [
    "screen-recorder",
    "video-trimmer",
    "voice-recorder",
    "microphone-test",
    "screen-tester",
  ],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  status: "stable",
});
