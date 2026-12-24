import type { Template } from "../_maker/templates";

/** Starting points for a link preview. Few and large words, because previews are small. Texts are examples to be replaced. */
export const TEMPLATES: readonly Template[] = [
  {
    id: "article",
    name: "Article",
    ground: { kind: "color", color: "#0f172a" },
    texts: [
      {
        text: "EXAMPLE KITCHEN",
        size: 5.5,
        font: "sans",
        color: "#fbbf24",
        down: -31,
      },
      {
        text: "Masala chai the way\nmy grandmother\nmakes it",
        size: 11.5,
        font: "serif",
        color: "#ffffff",
        down: 4,
      },
    ],
  },
  {
    id: "product",
    name: "Product",
    ground: { kind: "gradient", from: "#1d4ed8", to: "#0ea5e9", angle: 120 },
    texts: [
      {
        text: "Invoices in a minute",
        size: 15,
        font: "sans",
        color: "#ffffff",
        down: -8,
      },
      {
        text: "Free for small teams",
        size: 7.5,
        font: "sans",
        color: "#dbeafe",
        down: 14,
        bold: false,
      },
    ],
  },
  {
    id: "docs",
    name: "Guide",
    ground: { kind: "color", color: "#f5f0e6" },
    texts: [
      {
        text: "GUIDE",
        size: 5.5,
        font: "sans",
        color: "#ffffff",
        down: -28,
        ground: "plate",
        groundColor: "#0f766e",
      },
      {
        text: "How to repair\na bicycle tube",
        size: 16,
        font: "sans",
        color: "#1c1917",
        down: 3,
      },
    ],
  },
  {
    id: "event",
    name: "Event",
    ground: { kind: "gradient", from: "#4c1d95", to: "#be185d", angle: 135 },
    texts: [
      {
        text: "Harvest market",
        size: 19,
        font: "serif",
        color: "#ffffff",
        down: -10,
      },
      {
        text: "SATURDAY, 10 AM TO 4 PM",
        size: 7,
        font: "sans",
        color: "#fbcfe8",
        down: 17,
      },
    ],
  },
  {
    id: "bold",
    name: "Headline",
    ground: { kind: "color", color: "#fde047" },
    texts: [
      {
        text: "WE MOVED\nTO A NEW HOME",
        size: 25,
        font: "anton",
        color: "#111827",
        down: 0,
      },
    ],
  },
];
