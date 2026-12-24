"use client";

import { letters } from "../_kit/fancy-styles";
import { StylePage } from "../_kit/style-page";

const STYLES = [
  letters("small-caps", "Small caps"),
  letters("raised", "Raised (superscript)"),
  letters("lowered", "Lowered (subscript)"),
];

/** Writes text in small capitals and in raised or lowered letters. */
const SmallTextGenerator = () => (
  <StylePage example="Small text" styles={STYLES} />
);

export default SmallTextGenerator;
