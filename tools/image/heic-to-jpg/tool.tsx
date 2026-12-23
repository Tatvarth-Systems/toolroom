"use client";

import { Converter } from "../_kit/converter";

/** HEIC to JPG: opens iPhone photos in any browser and saves them as JPG or PNG. */
const HeicToJpg = () => (
  <Converter
    to={["jpg", "png"]}
    title="Drop HEIC photos from your iPhone"
    hint="HEIC and HEIF, as many as you like. They stay on this device."
    makeSample={false}
  />
);

export default HeicToJpg;
