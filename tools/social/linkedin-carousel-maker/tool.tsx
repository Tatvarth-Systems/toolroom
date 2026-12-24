"use client";

import { Deck, type DeckLook } from "../_maker/deck";
import { placeSlide, readSlides } from "./logic";
import { SLIDE_SIZES } from "./sizes";

const SAMPLE = `Four ways to a shorter meeting

Send the question first
People think better when they know on Monday what you will ask on Tuesday.

Invite fewer people
- Who decides?
- Who does the work?
- Everybody else gets the notes

End five minutes early
Use the time to write down who does what, while all are still in the room.

Which one will you try this week?`;

const LOOKS: readonly DeckLook[] = [
  {
    name: "Navy",
    ground: { kind: "color", color: "#0f172a" },
    style: { text: "#ffffff", accent: "#fbbf24", font: "sans", align: "left" },
  },
  {
    name: "Paper",
    ground: { kind: "color", color: "#f5f0e6" },
    style: { text: "#1c1917", accent: "#0f766e", font: "serif", align: "left" },
  },
  {
    name: "Violet",
    ground: { kind: "gradient", from: "#4c1d95", to: "#7c3aed", angle: 145 },
    style: { text: "#ffffff", accent: "#ddd6fe", font: "sans", align: "left" },
  },
  {
    name: "Poster",
    ground: { kind: "color", color: "#fde047" },
    style: { text: "#111827", accent: "#9f1239", font: "anton", align: "left" },
  },
  {
    name: "White",
    ground: { kind: "color", color: "#ffffff" },
    style: {
      text: "#1e293b",
      accent: "#1d4ed8",
      font: "sans",
      align: "center",
    },
  },
];

/** LinkedIn Carousel Maker: turns a text into slides and saves them as one PDF. */
const LinkedinCarouselMaker = () => (
  <Deck
    label="Text of your slides"
    hint="An empty line starts a new slide. The first line of each slide is its heading, and lines that start with a dash become a list."
    sample={SAMPLE}
    unit="slide"
    read={readSlides}
    place={placeSlide}
    sizes={SLIDE_SIZES}
    looks={LOOKS}
    fileName="slide"
    hasPdf
    nameLabel="Your name, on every slide"
  />
);

export default LinkedinCarouselMaker;
