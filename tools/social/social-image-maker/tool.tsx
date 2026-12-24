"use client";

import { IMAGE_SIZES } from "../_kit/image-sizes";
import { Maker } from "../_maker/maker";
import { TEMPLATES } from "./templates";

/** Social Image Maker: puts text and a logo on a background in the size of any platform. */
const SocialImageMaker = () => (
  <Maker sizes={IMAGE_SIZES} templates={TEMPLATES} />
);

export default SocialImageMaker;
