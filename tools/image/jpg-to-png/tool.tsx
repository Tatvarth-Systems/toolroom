"use client";

import { Converter } from "../_kit/converter";

/** JPG to PNG: saves photos without any further loss. */
const JpgToPng = () => (
  <Converter
    to={["png"]}
    title="Drop JPG files to turn into PNG"
    hint="JPG, JPEG and other pictures, as many as you like. They stay on this device."
  />
);

export default JpgToPng;
