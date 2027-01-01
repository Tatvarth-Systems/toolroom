import { Network } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "org-chart-maker",
  name: "Org Chart Maker",
  seoTitle: "Org Chart Maker: From Excel or a List, Free and Private",
  description:
    "Build an organisation chart by adding people or importing a list from Excel. Shows open positions and teams in color. Print it or save PNG and SVG.",
  tagline: "Make an organisation chart from a list of people.",
  category: "office",
  group: "planning",
  audiences: ["hr-teams", "small-business"],
  keywords: [
    "org chart maker",
    "organization chart maker free",
    "org chart from excel",
    "organisational chart generator",
    "company hierarchy chart",
    "reporting structure chart",
    "org chart from csv",
    "team structure chart",
  ],
  icon: Network,
  related: [
    "staff-rota-maker",
    "gantt-chart-maker",
    "csv-viewer",
    "salary-slip-generator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
