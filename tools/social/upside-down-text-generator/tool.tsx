"use client";

import { graphemes } from "@/tools/text/_kit/segment";

import type { FancyStyle } from "../_kit/fancy-styles";
import { flipLetters, flipText, mirrorText } from "../_kit/flip";
import { StylePage } from "../_kit/style-page";

const STYLES: readonly FancyStyle[] = [
  {
    id: "turned",
    name: "Upside down (turn your phone to read it)",
    apply: flipText,
  },
  { id: "in-place", name: "Letters turned, order kept", apply: flipLetters },
  { id: "mirrored", name: "Mirrored", apply: mirrorText },
  {
    id: "backwards",
    name: "Backwards",
    apply: (text) =>
      text
        .split("\n")
        .map((line) => graphemes(line).reverse().join(""))
        .join("\n"),
  },
];

/** Turns text upside down, mirrors it or writes it backwards. */
const UpsideDownTextGenerator = () => (
  <StylePage example="Upside down" styles={STYLES} />
);

export default UpsideDownTextGenerator;
