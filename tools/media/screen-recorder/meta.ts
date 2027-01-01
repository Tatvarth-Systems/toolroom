import { MonitorDot } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "screen-recorder",
  name: "Screen Recorder",
  seoTitle: "Screen Recorder Online: No Watermark, No Limit",
  description:
    "Record a tab, a window or your whole screen with computer sound and your voice. Save as MP4 or WebM, without a watermark, sign-up or upload.",
  tagline: "Record your screen with sound and voice, right in the browser.",
  category: "media",
  group: "record",
  audiences: ["educators", "marketers", "developers", "students"],
  keywords: [
    "screen recorder",
    "record screen online",
    "screen capture video",
    "record screen with audio",
    "free screen recorder no watermark",
    "record browser tab",
    "screen recorder without download",
    "record presentation",
  ],
  icon: MonitorDot,
  related: [
    "webcam-recorder",
    "video-trimmer",
    "video-compressor",
    "voice-recorder",
  ],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-30",
  status: "stable",
});
