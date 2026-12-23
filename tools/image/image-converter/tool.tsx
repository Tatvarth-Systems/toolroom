"use client";

import { Converter } from "../_kit/converter";

/** Image Converter: opens any common picture and saves it as JPG, PNG, WebP or AVIF. */
const ImageConverter = () => (
  <Converter
    to={["jpg", "png", "webp", "avif"]}
    title="Drop pictures to convert"
    seeThrough
  />
);

export default ImageConverter;
