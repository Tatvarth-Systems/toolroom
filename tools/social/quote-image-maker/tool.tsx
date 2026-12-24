"use client";

import { sizesOf } from "../_kit/image-sizes";
import { Deck, type DeckLook } from "../_maker/deck";
import { placeQuote, readQuotes } from "./logic";

const SIZES = sizesOf(
  "instagram-portrait",
  "instagram-square",
  "instagram-story",
  "pinterest-pin",
  "linkedin-post",
  "x-post",
  "facebook-link",
);

const SAMPLE = `A journey of a thousand miles begins with a single step.
— Lao Tzu

Well begun is half done.
— Proverb`;

const LOOKS: readonly DeckLook[] = [
  {
    name: "Paper",
    ground: { kind: "color", color: "#f5f0e6" },
    style: {
      text: "#1c1917",
      accent: "#b45309",
      font: "serif",
      align: "center",
    },
  },
  {
    name: "Night",
    ground: { kind: "gradient", from: "#0c1445", to: "#312e81", angle: 160 },
    style: {
      text: "#ffffff",
      accent: "#fde047",
      font: "serif",
      align: "center",
    },
  },
  {
    name: "Forest",
    ground: { kind: "color", color: "#134e4a" },
    style: { text: "#f0fdfa", accent: "#5eead4", font: "sans", align: "left" },
  },
  {
    name: "Poster",
    ground: { kind: "color", color: "#fde047" },
    style: { text: "#111827", accent: "#b91c1c", font: "anton", align: "left" },
  },
  {
    name: "Note",
    ground: { kind: "gradient", from: "#fecdd3", to: "#fef3c7", angle: 120 },
    style: {
      text: "#881337",
      accent: "#be123c",
      font: "caveat",
      align: "center",
    },
  },
];

/** Quote Image Maker: turns one quote or a whole list into pictures. */
const QuoteImageMaker = () => (
  <Deck
    label="Your quotes"
    hint="Leave an empty line between quotes. Start the last line of a quote with a dash to name who said it."
    sample={SAMPLE}
    unit="picture"
    read={readQuotes}
    place={placeQuote}
    sizes={SIZES}
    looks={LOOKS}
    fileName="quote"
    nameLabel="Your name or handle, on every picture"
  />
);

export default QuoteImageMaker;
