"use client";

import { Converter } from "../_kit/converter";
import { makeSampleFile } from "../_kit/sample";

/** Draws the sample as a PNG. */
const makePng = () => makeSampleFile("market.png", "image/png");

/** PNG to JPG: puts a color behind see-through parts and saves small JPG files. */
const PngToJpg = () => (
  <Converter
    to={["jpg"]}
    title="Drop PNG files to turn into JPG"
    hint="PNG and other pictures, as many as you like. Pasting a screenshot works too."
    makeSample={makePng}
    seeThrough
  />
);

export default PngToJpg;
