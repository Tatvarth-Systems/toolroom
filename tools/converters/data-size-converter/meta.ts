import { HardDrive } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "data-size-converter",
  name: "Data Size Converter",
  seoTitle: "Data Size Converter: MB to GB, GB to TB, Mbps to MB",
  description:
    "Convert KB, MB, GB, TB, KiB, GiB and bits, see how long a download takes, and why a 1 TB drive shows 931 GB. Works in your browser.",
  tagline: "Convert MB, GB, TB and bits, and work out download times.",
  category: "converters",
  group: "digital",
  audiences: ["developers", "students", "data-analysts"],
  keywords: [
    "data size converter",
    "mb to gb",
    "gb to mb",
    "gb to tb",
    "kb to mb",
    "bytes to mb",
    "gib to gb",
    "mbit to mb",
    "download time calculator",
    "1 tb in gb",
  ],
  icon: HardDrive,
  related: [
    "number-base-converter",
    "file-checksum",
    "unix-timestamp-converter",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
