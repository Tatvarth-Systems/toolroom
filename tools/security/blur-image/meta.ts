import { SquareDashed } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "blur-image",
  name: "Blur Image",
  seoTitle: "Blur Faces and Hide Text in a Picture, for Good",
  description:
    "Cover faces, number plates, names and account numbers in a picture with a solid box, pixels or blur. The covered part is really gone. No upload.",
  tagline: "Hide faces, numbers and names before you share a picture.",
  category: "security",
  group: "privacy",
  audiences: ["small-business", "educators", "writers"],
  keywords: [
    "blur image",
    "blur face in photo",
    "censor image",
    "hide text in image",
    "pixelate image",
    "blur part of picture",
    "redact screenshot",
    "black out text in image",
    "blur number plate",
  ],
  icon: SquareDashed,
  related: [
    "image-metadata-remover",
    "image-metadata-viewer",
    "file-encryption",
    "secret-redactor",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
