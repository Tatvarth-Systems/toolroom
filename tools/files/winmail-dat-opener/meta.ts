import { PackageOpen } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "winmail-dat-opener",
  name: "Winmail.dat Opener",
  seoTitle: "Winmail.dat Opener: Get the Real Attachments",
  description:
    "Received a winmail.dat and not the file you expected? Open it here and save the real attachments. Works on iPhone, Mac and any browser, with no upload.",
  tagline: "The attachment is in there. Take it out.",
  category: "files",
  group: "open-and-inspect",
  audiences: ["small-business", "educators"],
  keywords: [
    "winmail.dat opener",
    "open winmail.dat",
    "winmail.dat reader",
    "what is winmail.dat",
    "winmail.dat on iphone",
    "winmail.dat on mac",
    "tnef viewer",
    "noname attachment",
  ],
  icon: PackageOpen,
  related: [
    "msg-viewer",
    "eml-viewer",
    "archive-extractor",
    "file-type-checker",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
