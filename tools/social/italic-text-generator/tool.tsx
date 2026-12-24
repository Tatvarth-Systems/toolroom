"use client";

import { letters, lined } from "../_kit/fancy-styles";
import { StylePage } from "../_kit/style-page";

const STYLES = [
  letters("italic-sans", "Italic"),
  letters("italic", "Italic with serifs"),
  letters("bold-italic-sans", "Bold italic"),
  letters("bold-italic", "Bold italic with serifs"),
  lined("italic-sans", "underline", "Italic and underlined"),
];

/** Writes text in the slanted alphabets of Unicode. */
const ItalicTextGenerator = () => (
  <StylePage example="Italic text" styles={STYLES} />
);

export default ItalicTextGenerator;
