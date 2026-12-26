import { FileText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "audio-to-text",
  name: "Audio to Text",
  seoTitle: "Audio to Text: Transcribe Recordings Privately",
  description:
    "Turn interviews, lectures and voice notes into text in your browser. For English, Spanish, Portuguese and German. The recording is never uploaded.",
  tagline: "Get a written draft of what was said, without uploading it.",
  category: "media",
  group: "convert",
  audiences: ["writers", "students", "educators", "marketers"],
  keywords: [
    "audio to text",
    "transcribe audio",
    "speech to text",
    "mp3 to text",
    "voice memo to text",
    "transcribe interview",
    "video to text",
    "offline transcription",
    "free transcription",
  ],
  icon: FileText,
  related: [
    "auto-subtitle-generator",
    "voice-recorder",
    "background-noise-remover",
    "audio-trimmer",
  ],
  addedAt: "2026-12-26",
  updatedAt: "2026-12-26",
  status: "beta",
});
