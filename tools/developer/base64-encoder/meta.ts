import { Binary } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "base64-encoder",
  name: "Base64 Encoder and Decoder",
  seoTitle: "Base64 Encode and Decode Online: Text, Files, Images",
  description:
    "Encode text or files to Base64 and decode Base64 back, with correct Unicode, URL-safe output and image preview. Works in your browser with no upload.",
  tagline:
    "Turn text or files into Base64 and back, with emoji and Hindi kept intact.",
  category: "developer",
  group: "encoders",
  audiences: ["developers", "designers"],
  keywords: [
    "base64 encode",
    "base64 decode",
    "base64 encoder",
    "base64 decoder",
    "image to base64",
    "base64 to image",
    "file to base64",
    "base64url",
    "data uri generator",
  ],
  icon: Binary,
  related: ["url-encoder", "text-to-binary", "jwt-decoder"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
