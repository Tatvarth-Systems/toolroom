"use client";

import { Converter } from "../_kit/converter";

/** Image to WebP: makes small files for websites from photos and graphics. */
const ImageToWebp = () => (
  <Converter to={["webp"]} title="Drop pictures to turn into WebP" />
);

export default ImageToWebp;
