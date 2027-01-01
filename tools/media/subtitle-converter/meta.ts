import { FileType } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "subtitle-converter",
  name: "Subtitle Converter",
  seoTitle: "Subtitle Converter: SRT, VTT, ASS, SBV and Text",
  description:
    "Convert subtitles between SRT, WebVTT, ASS, SBV and LRC, or turn them into plain text. Several files at once, and old alphabets can be repaired.",
  tagline:
    "Change subtitle files into the format you need, or into plain text.",
  category: "media",
  group: "subtitles",
  audiences: ["educators", "marketers", "developers", "writers"],
  keywords: [
    "subtitle converter",
    "srt to vtt",
    "vtt to srt",
    "ass to srt",
    "srt to txt",
    "sbv to srt",
    "srt to text",
    "convert subtitles",
  ],
  icon: FileType,
  related: [
    "subtitle-editor",
    "subtitle-shifter",
    "add-subtitles-to-video",
    "video-converter",
  ],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-30",
  status: "stable",
});
