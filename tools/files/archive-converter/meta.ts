import { ArrowRightLeft } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "archive-converter",
  name: "Archive Converter",
  seoTitle: "Archive Converter: RAR, 7z, TAR.GZ to ZIP or 7z",
  description:
    "Convert archives between formats in your browser: RAR, 7z, ISO, TAR.GZ and others to ZIP, 7z or TAR.GZ. Many at once, with a password if you want one.",
  tagline: "Convert archives to ZIP, 7z or TAR.GZ, many at once.",
  category: "files",
  group: "archives",
  audiences: ["developers", "small-business"],
  keywords: [
    "archive converter",
    "7z to zip",
    "tar.gz to zip",
    "zip to 7z",
    "zip to tar.gz",
    "convert archive online",
    "iso to zip",
    "tgz to zip",
    "rar to 7z",
    "convert 7z to zip",
  ],
  icon: ArrowRightLeft,
  related: ["archive-extractor", "rar-to-zip", "zip-creator", "7z-extractor"],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
