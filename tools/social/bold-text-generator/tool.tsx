"use client";

import { letters, lined } from "../_kit/fancy-styles";
import { StylePage } from "../_kit/style-page";

const STYLES = [
  letters("bold-sans", "Bold"),
  letters("bold", "Bold with serifs"),
  letters("bold-italic-sans", "Bold italic"),
  letters("bold-italic", "Bold italic with serifs"),
  letters("bold-script", "Bold cursive"),
  letters("bold-fraktur", "Bold gothic"),
  letters("squared-dark", "White on dark boxes"),
  lined("bold-sans", "underline", "Bold and underlined"),
];

/** Writes text in the bold alphabets of Unicode. */
const BoldTextGenerator = () => (
  <StylePage example="Bold text" styles={STYLES} />
);

export default BoldTextGenerator;
