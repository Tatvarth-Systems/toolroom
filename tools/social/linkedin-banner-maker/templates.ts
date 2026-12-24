import type { Template } from "../_maker/templates";

/** Starting points for a cover. The words keep clear of the profile photo. Texts are examples to be replaced. */
export const TEMPLATES: readonly Template[] = [
  {
    id: "offer",
    name: "What I do",
    ground: { kind: "gradient", from: "#0f172a", to: "#334155", angle: 100 },
    texts: [
      {
        text: "I make supply chains boring",
        size: 18,
        font: "sans",
        color: "#ffffff",
        down: -10,
      },
      {
        text: "Planning, sourcing, fewer surprises",
        size: 11,
        font: "sans",
        color: "#cbd5e1",
        down: 18,
        bold: false,
      },
    ],
  },
  {
    id: "role",
    name: "Role and topic",
    ground: { kind: "gradient", from: "#134e4a", to: "#0f766e", angle: 90 },
    texts: [
      {
        text: "Physics teacher",
        size: 28,
        font: "serif",
        color: "#ffffff",
        down: -11,
      },
      {
        text: "Curious classrooms, simple experiments",
        size: 11,
        font: "sans",
        color: "#99f6e4",
        down: 20,
        bold: false,
      },
    ],
  },
  {
    id: "hiring",
    name: "Hiring",
    ground: { kind: "color", color: "#fde047" },
    texts: [
      {
        text: "WE ARE HIRING",
        size: 36,
        font: "anton",
        color: "#1c1917",
        down: -9,
      },
      {
        text: "Warehouse and office, starting in May",
        size: 11,
        font: "sans",
        color: "#1c1917",
        down: 26,
      },
    ],
  },
  {
    id: "light",
    name: "Light",
    ground: { kind: "color", color: "#f5f0e6" },
    texts: [
      {
        text: "Words that people finish reading",
        size: 17,
        font: "serif",
        color: "#1c1917",
        down: -9,
      },
      {
        text: "Editor for reports and websites",
        size: 11,
        font: "sans",
        color: "#0f766e",
        down: 16,
      },
    ],
  },
  {
    id: "single",
    name: "One line",
    ground: { kind: "gradient", from: "#1e3a8a", to: "#7c3aed", angle: 90 },
    texts: [
      {
        text: "Open to new projects",
        size: 24,
        font: "sans",
        color: "#ffffff",
        down: 0,
      },
    ],
  },
];
