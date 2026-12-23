"use client";

import { Converter } from "../_kit/converter";

/** AVIF to JPG: saves AVIF pictures as JPG or PNG. */
const AvifToJpg = () => (
  <Converter
    to={["jpg", "png"]}
    title="Drop AVIF files to turn into JPG"
    hint="AVIF and other pictures, as many as you like. They stay on this device."
    makeSample={false}
    seeThrough
  />
);

export default AvifToJpg;
