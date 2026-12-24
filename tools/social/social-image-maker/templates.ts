import type { Template } from "../_maker/templates";

/** Starting points for a post. Texts are examples to be replaced. */
export const TEMPLATES: readonly Template[] = [
  {
    id: "news",
    name: "News",
    ground: { kind: "gradient", from: "#7c2d12", to: "#ea580c", angle: 145 },
    texts: [
      {
        text: "SAY HELLO TO",
        size: 5,
        font: "sans",
        color: "#fed7aa",
        down: -26,
      },
      {
        text: "OUR NEW\nWORKSHOP",
        size: 17,
        font: "anton",
        color: "#ffffff",
        down: 0,
      },
      {
        text: "Open from Monday, 9 am",
        size: 5.5,
        font: "sans",
        color: "#ffedd5",
        down: 28,
      },
    ],
  },
  {
    id: "offer",
    name: "Offer",
    ground: { kind: "color", color: "#fde047" },
    texts: [
      {
        text: "THIS WEEK ONLY",
        size: 5.5,
        font: "sans",
        color: "#ffffff",
        ground: "plate",
        groundColor: "#1c1917",
        down: -26,
      },
      {
        text: "20% OFF",
        size: 26,
        font: "anton",
        color: "#1c1917",
        down: 0,
      },
      {
        text: "on all brass lamps",
        size: 7,
        font: "sans",
        color: "#1c1917",
        down: 26,
      },
    ],
  },
  {
    id: "tip",
    name: "Tip",
    ground: { kind: "color", color: "#f5f0e6" },
    texts: [
      {
        text: "GOOD TO KNOW",
        size: 4.5,
        font: "sans",
        color: "#0f766e",
        down: -28,
      },
      {
        text: "Water your plants\nin the morning,\nnot at noon.",
        size: 10,
        font: "serif",
        color: "#1c1917",
        down: 0,
      },
      {
        text: "Your name",
        size: 5,
        font: "sans",
        bold: false,
        color: "#57534e",
        down: 30,
      },
    ],
  },
  {
    id: "event",
    name: "Event",
    ground: { kind: "gradient", from: "#0c1445", to: "#4338ca", angle: 180 },
    texts: [
      {
        text: "Open-air cinema",
        size: 10,
        font: "serif",
        color: "#ffffff",
        down: -20,
      },
      {
        text: "SAT 14 MARCH, 7 PM",
        size: 7.5,
        font: "sans",
        color: "#fde047",
        down: 2,
      },
      {
        text: "Riverside Park, free entry",
        size: 5.5,
        font: "sans",
        bold: false,
        color: "#e0e7ff",
        down: 20,
      },
    ],
  },
  {
    id: "thanks",
    name: "Thank you",
    ground: { kind: "gradient", from: "#fecdd3", to: "#fef3c7", angle: 120 },
    texts: [
      {
        text: "Thank you!",
        size: 24,
        font: "caveat",
        color: "#881337",
        down: -6,
      },
      {
        text: "for 1,000 orders",
        size: 7,
        font: "sans",
        color: "#881337",
        down: 20,
      },
    ],
  },
  {
    id: "plain",
    name: "Only a text",
    ground: { kind: "color", color: "#1e293b" },
    texts: [
      { text: "Your text", size: 14, font: "sans", color: "#ffffff", down: 0 },
    ],
  },
];
