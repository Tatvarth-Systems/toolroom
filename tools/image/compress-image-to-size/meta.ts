import { Gauge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "compress-image-to-size",
  name: "Compress Image to Size",
  seoTitle: "Compress Image to 20 KB, 50 KB, 100 KB or Any Size",
  description:
    "Type a limit such as 50 KB and get the best-looking photo below it. Also meets a minimum size. Made for exam, job and visa forms. Nothing is uploaded.",
  tagline: "Get a photo under the KB limit of a form, at its best quality.",
  category: "image",
  group: "compress",
  audiences: ["students", "small-business", "educators", "job-seekers"],
  keywords: [
    "compress image to 50kb",
    "compress image to 20kb",
    "compress image to 100kb",
    "reduce photo size in kb",
    "image size reducer in kb",
    "resize image in kb",
    "increase image size in kb",
    "photo size for online form",
  ],
  icon: Gauge,
  related: [
    "image-compressor",
    "image-resizer",
    "image-cropper",
    "compress-pdf-to-size",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
