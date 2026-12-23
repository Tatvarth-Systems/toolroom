import { JpegImage } from "pdfjs-dist/image_decoders/pdf.image_decoders.min.mjs";
import { expect, it } from "vitest";

import { encodeGrayJpeg, readJpegHeader, stripJpeg } from "./jpeg";

/** Draws a gray picture with a slope, a hard edge and some texture. */
const drawGray = (width: number, height: number): Uint8Array =>
  Uint8Array.from({ length: width * height }, (_, index) => {
    const [x, y] = [index % width, Math.floor(index / width)];
    return x > width / 2 ? (y % 9 < 4 ? 20 : 235) : (x * 3 + y * 2) % 256;
  });

/** Gives the average difference between a picture and its JPEG. */
const lossOf = (gray: Uint8Array, jpeg: Uint8Array): number => {
  const image = new JpegImage();
  image.parse(jpeg);
  const { width, height } = image;
  const read = image.getData({ width, height });
  expect(read.length).toBe(gray.length);
  return (
    gray.reduce((sum, value, index) => sum + Math.abs(value - read[index]), 0) /
    gray.length
  );
};

it.each([
  [64, 48],
  [61, 45],
  [1, 1],
  [7, 200],
])(
  "writes a gray JPEG of %i by %i that decodes to the same picture",
  (w, h) => {
    const gray = drawGray(w, h);
    const jpeg = encodeGrayJpeg(gray, w, h, 0.95);
    expect(readJpegHeader(jpeg)).toEqual({
      width: w,
      height: h,
      components: 1,
    });
    expect(lossOf(gray, jpeg)).toBeLessThan(4);
  },
);

it("trades quality for size", () => {
  const gray = drawGray(256, 256);
  const [fine, coarse] = [0.95, 0.3].map((quality) =>
    encodeGrayJpeg(gray, 256, 256, quality),
  );
  expect(coarse.length).toBeLessThan(fine.length * 0.7);
  expect(lossOf(gray, coarse)).toBeGreaterThan(lossOf(gray, fine));
});

it("survives extreme values without breaking the code", () => {
  const noise = Uint8Array.from({ length: 4096 }, (_, index) =>
    (index * 7919) % 3 ? 255 : 0,
  );
  expect(lossOf(noise, encodeGrayJpeg(noise, 64, 64, 1))).toBeLessThan(3);
});

it("takes camera data out and leaves the picture as it was", () => {
  const gray = drawGray(32, 32);
  const jpeg = encodeGrayJpeg(gray, 32, 32, 0.9);
  const exif = [0xff, 0xe1, 0, 8, 69, 120, 105, 102, 0, 0];
  const tagged = Uint8Array.from([
    ...jpeg.subarray(0, 2),
    ...exif,
    ...jpeg.subarray(2),
  ]);
  expect(stripJpeg(tagged)).toEqual(jpeg);
  expect(readJpegHeader(tagged)?.width).toBe(32);
  expect(readJpegHeader(Uint8Array.of(1, 2, 3))).toBeUndefined();
});
