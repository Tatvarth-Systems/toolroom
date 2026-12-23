import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

import { splitImage } from "@/tools/security/_kit/image-parts";

import { writeIndexedPng } from "./indexed-png";
import { toIndexed, type Indexed } from "./palette";

/** Makes a picture from a function that gives the color of each pixel. */
const draw = (
  width: number,
  height: number,
  color: (x: number, y: number) => number[],
) => ({
  width,
  height,
  data: Uint8ClampedArray.from(
    Array.from({ length: width * height }, (_, i) =>
      color(i % width, Math.floor(i / width)),
    ).flat(),
  ),
});

/** Reads the pixels back from a list of colors. */
const unfold = ({ pixels, colors }: Indexed) =>
  [...pixels].flatMap((index) => colors[index]);

const gradient = draw(128, 128, (x, y) => [x * 2, y * 2, 255 - x, 255]);

describe("toIndexed", () => {
  it("keeps a picture with few colors exactly", () => {
    const logo = draw(20, 20, (x, y) => [x * 10, 0, 7, y < 10 ? 0 : 255]);
    const indexed = toIndexed(logo);
    expect(unfold(indexed)).toEqual([...logo.data]);
    expect(indexed.colors).toHaveLength(40);
  });

  it("stays close to a photo with 256 colors", () => {
    const seen = unfold(toIndexed(gradient));
    const error =
      seen.reduce((sum, v, i) => sum + Math.abs(v - gradient.data[i]), 0) /
      seen.length;
    expect(error).toBeLessThan(6);
  });

  it("never uses more colors than asked for", () => {
    for (const most of [2, 16, 100])
      expect(toIndexed(gradient, most).colors.length).toBeLessThanOrEqual(most);
  });

  it("keeps clear and solid parts clear and solid", () => {
    const cutout = draw(64, 64, (x, y) =>
      x < 8 ? [0, 0, 0, 0] : [x * 4, y * 4, x * y, x < 12 ? x * 20 : 255],
    );
    const seen = unfold(toIndexed(cutout, 64));
    for (let i = 0; i < seen.length; i += 4) {
      if (cutout.data[i + 3] === 0) expect(seen[i + 3]).toBe(0);
      if (cutout.data[i + 3] === 255) expect(seen[i + 3]).toBeGreaterThan(235);
    }
  });
});

describe("writeIndexedPng", () => {
  it("writes a PNG that holds the same pixels", async () => {
    const indexed = toIndexed(
      draw(5, 3, (x, y) => [x * 50, y * 50, 0, x ? 255 : 0]),
    );
    const { parts } = splitImage(await writeIndexedPng(indexed));
    /** Finds the content of a chunk. */
    const body = (name: string) => parts.find((p) => p.name === name)!.body;
    expect([...body("IHDR")]).toEqual([0, 0, 0, 5, 0, 0, 0, 3, 8, 3, 0, 0, 0]);
    expect([...body("tRNS")]).toEqual([0, 0, 0]);
    const rows = inflateSync(body("IDAT"));
    expect(rows).toHaveLength(18);
    expect([...rows.subarray(1, 6)]).toEqual([
      ...indexed.pixels.subarray(0, 5),
    ]);
  });
});
