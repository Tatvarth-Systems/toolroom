import { LockKeyhole } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "chmod-calculator",
  name: "Chmod Calculator",
  seoTitle: "Chmod Calculator: What Do 755, 644 and 777 Mean?",
  description:
    "Convert Linux file permissions between numbers, letters and check boxes. See what 755 or 644 allows for files and folders, with warnings for unsafe ones.",
  tagline: "Tick who may do what and get the right chmod command.",
  category: "developer",
  group: "devops",
  audiences: ["developers"],
  keywords: [
    "chmod calculator",
    "chmod 755",
    "chmod 644",
    "chmod 777",
    "linux file permissions",
    "unix permissions calculator",
    "rwxr-xr-x",
    "umask calculator",
    "octal permissions",
  ],
  icon: LockKeyhole,
  related: [
    "crontab-to-systemd",
    "number-base-converter",
    "key-pair-generator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
