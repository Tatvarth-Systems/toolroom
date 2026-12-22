import { Fingerprint } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "uuid-generator",
  name: "UUID Generator",
  seoTitle: "UUID Generator: v4, v7, ULID and Nano ID in Bulk",
  description:
    "Generate UUID v4 and v7, ULIDs and Nano IDs, one or thousands at a time. Paste an existing ID to see its version and creation time. Runs in your browser.",
  tagline:
    "Make UUIDs, ULIDs and Nano IDs in bulk, or find out when an ID was created.",
  category: "developer",
  group: "generators",
  audiences: ["developers"],
  keywords: [
    "uuid generator",
    "guid generator",
    "uuid v4",
    "uuid v7 generator",
    "ulid generator",
    "nanoid generator",
    "bulk uuid generator",
    "uuid decoder",
    "uuid to timestamp",
  ],
  icon: Fingerprint,
  related: [
    "random-string-generator",
    "mock-data-generator",
    "unix-timestamp-converter",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
