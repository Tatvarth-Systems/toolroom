import type { ImageSize } from "../_kit/image-sizes";

/** Shapes of slides. LinkedIn takes documents of any shape, so these are only customary. */
export const SLIDE_SIZES: readonly ImageSize[] = [
  { id: "portrait", use: "Portrait", width: 1080, height: 1350 },
  { id: "square", use: "Square", width: 1080, height: 1080 },
  { id: "landscape", use: "Landscape", width: 1920, height: 1080 },
].map((size) => ({
  ...size,
  platform: "Slides",
  kind: "post",
  basis: "reported",
}));
