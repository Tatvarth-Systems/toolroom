import { FileVideo } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "video-converter",
  name: "Video Converter",
  seoTitle: "Video Converter: MP4, WebM, MOV and MKV, No Upload",
  description:
    "Convert MOV, MKV, WebM and other videos to MP4 or back in your browser. Without quality loss where possible, no upload, no watermark, no waiting line.",
  tagline:
    "Turn any video into one that plays, often without touching its quality.",
  category: "media",
  group: "convert",
  audiences: ["marketers", "educators", "students", "small-business"],
  keywords: [
    "video converter",
    "mov to mp4",
    "mkv to mp4",
    "webm to mp4",
    "convert video to mp4",
    "iphone video to mp4",
    "hevc to h264",
    "mp4 to webm",
    "convert video without uploading",
  ],
  icon: FileVideo,
  related: [
    "video-trimmer",
    "video-to-mp3",
    "video-compressor",
    "file-metadata-viewer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
  featured: true,
});
