import type { Template } from "../_maker/templates";

/** Starting points for a channel banner. Everything lies in the part that phones show. Texts are examples to be replaced. */
export const TEMPLATES: readonly Template[] = [
  {
    id: "schedule",
    name: "With a schedule",
    ground: { kind: "gradient", from: "#0f172a", to: "#1d4ed8", angle: 100 },
    texts: [
      {
        text: "THE BACKYARD LAB",
        size: 30,
        font: "anton",
        color: "#ffffff",
        down: -12,
      },
      {
        text: "New experiment every Friday",
        size: 13,
        font: "sans",
        color: "#bfdbfe",
        down: 24,
      },
    ],
  },
  {
    id: "warm",
    name: "Warm",
    ground: { kind: "gradient", from: "#7c2d12", to: "#f59e0b", angle: 90 },
    texts: [
      {
        text: "Slow Bread",
        size: 36,
        font: "serif",
        color: "#ffffff",
        down: -10,
      },
      {
        text: "Baking without hurry",
        size: 13,
        font: "sans",
        color: "#ffedd5",
        down: 26,
        bold: false,
      },
    ],
  },
  {
    id: "plain",
    name: "Plain",
    ground: { kind: "color", color: "#f5f0e6" },
    texts: [
      {
        text: "Paper & Ink",
        size: 34,
        font: "serif",
        color: "#1c1917",
        down: -9,
      },
      {
        text: "Letters, notebooks, pens",
        size: 13,
        font: "sans",
        color: "#0f766e",
        down: 26,
      },
    ],
  },
  {
    id: "bold",
    name: "Loud",
    ground: { kind: "color", color: "#fde047" },
    texts: [
      {
        text: "NIGHT BUS STORIES",
        size: 36,
        font: "anton",
        color: "#111827",
        down: 0,
      },
    ],
  },
  {
    id: "hand",
    name: "Handwritten",
    ground: { kind: "gradient", from: "#134e4a", to: "#0d9488", angle: 60 },
    texts: [
      {
        text: "Mira's little garden",
        size: 42,
        font: "caveat",
        color: "#ffffff",
        down: -8,
      },
      {
        text: "From seed to table",
        size: 12,
        font: "sans",
        color: "#ccfbf1",
        down: 28,
      },
    ],
  },
];
