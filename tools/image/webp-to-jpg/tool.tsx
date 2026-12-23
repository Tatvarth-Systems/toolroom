"use client";

import { Converter } from "../_kit/converter";
import { makeSampleFile } from "../_kit/sample";

/** Draws the sample as a WebP, where the browser can write one. */
const makeWebp = () => makeSampleFile("market.webp", "image/webp");

/** WebP to JPG: saves pictures from websites in the format that every program opens. */
const WebpToJpg = () => (
  <Converter
    to={["jpg"]}
    title="Drop WebP files to turn into JPG"
    hint="WebP and other pictures, as many as you like. They stay on this device."
    makeSample={makeWebp}
    seeThrough
  />
);

export default WebpToJpg;
