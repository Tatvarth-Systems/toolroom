"use client";

import { letters, lined } from "../_kit/fancy-styles";
import { StylePage } from "../_kit/style-page";

const STYLES = [
  letters("bold-script", "Bold cursive"),
  letters("script", "Fine cursive"),
  letters("bold-fraktur", "Bold gothic"),
  letters("fraktur", "Gothic"),
  letters("italic", "Slanted, like a book"),
  lined("bold-script", "underline", "Bold cursive, underlined"),
];

/** Writes text in the handwriting alphabets of Unicode. */
const CursiveTextGenerator = () => (
  <StylePage example="Cursive text" styles={STYLES} />
);

export default CursiveTextGenerator;
