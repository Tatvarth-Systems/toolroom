"use client";

import { Converter } from "../_kit/converter";
import { makeSampleFile } from "../_kit/sample";

/** Draws the sample as a WebP, where the browser can write one. */
const makeWebp = () => makeSampleFile("market.webp", "image/webp");

/** WebP to PNG: keeps see-through parts and every pixel. */
const WebpToPng = () => (
  <Converter
    to={["png"]}
    title="Drop WebP files to turn into PNG"
    hint="WebP and other pictures, as many as you like. They stay on this device."
    makeSample={makeWebp}
  />
);

export default WebpToPng;
