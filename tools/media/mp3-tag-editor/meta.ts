import { Tags } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "mp3-tag-editor",
  name: "MP3 Tag Editor",
  seoTitle: "MP3 Tag Editor: Title, Artist and Cover Art",
  description:
    "Edit title, artist, album, cover, lyrics and more in MP3 files, one song or a whole album. The sound stays untouched, byte for byte. Free, no upload.",
  tagline:
    "Change title, artist, cover and lyrics of MP3s without touching the sound.",
  category: "media",
  group: "audio",
  audiences: ["educators", "writers", "marketers"],
  keywords: [
    "mp3 tag editor",
    "id3 tag editor",
    "edit mp3 metadata",
    "add album art to mp3",
    "change mp3 cover",
    "change artist name on mp3",
    "edit song information",
    "mp3 metadata remover",
    "batch mp3 tag editor",
  ],
  icon: Tags,
  related: [
    "audio-converter",
    "audio-splitter",
    "file-metadata-viewer",
    "video-to-mp3",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
