import { Grid3x3 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "graph-paper-generator",
  name: "Graph Paper Generator",
  seoTitle: "Graph Paper Generator: Printable Grid, Dot and Lined Paper",
  description:
    "Make graph paper in exact millimetres: squares, dots, isometric, hexagon, polar, log, Cornell notes and music staves. Print on A4, A3 or Letter, or save it.",
  tagline: "Print graph, dot, lined and isometric paper to size.",
  category: "office",
  group: "printables",
  audiences: ["students", "educators", "designers"],
  keywords: [
    "graph paper generator",
    "printable graph paper",
    "graph paper a4 pdf",
    "dot grid paper",
    "isometric paper",
    "millimetre graph paper",
    "cornell notes template",
    "hexagon paper",
    "semi log graph paper",
  ],
  icon: Grid3x3,
  related: ["printable-planner", "timetable-maker", "print-size-calculator"],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
