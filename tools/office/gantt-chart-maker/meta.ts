import { ChartGantt } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gantt-chart-maker",
  name: "Gantt Chart Maker",
  seoTitle: "Gantt Chart Maker: Free Online, No Sign-Up or Watermark",
  description:
    "Type or paste your tasks and get a Gantt chart with working days, holidays and links. See what decides the end date. Save as PDF, PNG or SVG.",
  tagline: "Turn a task list into a project plan with real dates.",
  category: "office",
  group: "planning",
  audiences: ["small-business", "marketers", "students"],
  keywords: [
    "gantt chart maker",
    "free gantt chart maker",
    "gantt chart online",
    "project timeline maker",
    "gantt chart from excel",
    "critical path calculator",
    "project schedule template",
    "gantt chart with dependencies",
  ],
  icon: ChartGantt,
  related: [
    "working-days-calculator",
    "org-chart-maker",
    "staff-rota-maker",
    "csv-chart-maker",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
