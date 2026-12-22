import { MonitorSmartphone } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "user-agent-parser",
  name: "User Agent Parser",
  seoTitle: "User Agent Parser: What Is My Browser and Device?",
  description:
    "See your own user agent or paste any other to find the browser, version, system and device. Recognises bots and reads whole server logs. No upload.",
  tagline: "Turn a cryptic browser text into a name, a system and a device.",
  category: "developer",
  group: "web",
  audiences: ["developers"],
  keywords: [
    "user agent parser",
    "what is my user agent",
    "user agent string",
    "detect browser",
    "detect bot user agent",
    "user agent lookup",
    "my browser version",
    "googlebot user agent",
    "user agent list",
  ],
  icon: MonitorSmartphone,
  related: ["http-status-codes", "curl-builder", "har-viewer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
