"use client";

import { Converter } from "../_kit/converter";

/** TIFF to JPG: saves every page of a TIFF scan as a picture. */
const TiffToJpg = () => (
  <Converter
    to={["jpg", "png"]}
    title="Drop TIFF files or scans"
    hint="TIF and TIFF, also with several pages. They stay on this device."
    makeSample={false}
    seeThrough
  />
);

export default TiffToJpg;
