import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

import { icoFile, reachOf, solidPng } from "./icon-files";

describe("solidPng", () => {
  it("writes red, green and blue without transparency", async () => {
    // Two rows of two pixels, as a canvas gives them.
    const png = await solidPng(
      [255, 0, 0, 255, 0, 255, 0, 255, 10, 20, 30, 255, 0, 0, 255, 255],
      2,
      2,
    );
    const view = new DataView(png.buffer);
    expect([...png.slice(1, 4)]).toEqual([80, 78, 71]);
    expect([view.getUint32(16), view.getUint32(20)]).toEqual([2, 2]);
    expect(png[25]).toBe(2);
    const length = view.getUint32(33);
    const rows = [...inflateSync(png.slice(41, 41 + length))];
    // Adds the row above again, as a reader does.
    const second = rows.slice(8).map((value, i) => (value + rows[1 + i]) % 256);
    expect(rows.slice(0, 7)).toEqual([2, 255, 0, 0, 0, 255, 0]);
    expect(second).toEqual([10, 20, 30, 0, 0, 255]);
  });
});

describe("icoFile", () => {
  it("lists every picture with its place in the file", () => {
    const ico = icoFile([
      { size: 16, data: new Uint8Array([1, 2, 3]) },
      { size: 256, data: new Uint8Array([4, 5]) },
    ]);
    const view = new DataView(ico.buffer);
    expect([...ico.slice(0, 6)]).toEqual([0, 0, 1, 0, 2, 0]);
    expect([ico[6], ico[7], ico[22]]).toEqual([16, 16, 0]);
    expect([view.getUint32(14, true), view.getUint32(18, true)]).toEqual([
      3, 38,
    ]);
    expect([view.getUint32(30, true), view.getUint32(34, true)]).toEqual([
      2, 41,
    ]);
    expect([...ico.slice(38)]).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("reachOf", () => {
  /** Makes a picture where only some pixels can be seen. */
  const picture = (size: number, seen: (x: number, y: number) => boolean) =>
    Array.from({ length: size * size }, (_, i) => [
      0,
      0,
      0,
      seen(i % size, Math.floor(i / size)) ? 255 : 0,
    ]).flat();

  it("reaches the corners of a full square but not of a circle", () => {
    expect(
      reachOf(
        picture(40, () => true),
        40,
        40,
      ),
    ).toBeCloseTo(Math.SQRT2, 5);
    const circle = picture(40, (x, y) => Math.hypot(x - 19.5, y - 19.5) < 19.5);
    expect(reachOf(circle, 40, 40)).toBeLessThan(1.05);
  });

  it("is 0 for an empty picture", () => {
    expect(
      reachOf(
        picture(4, () => false),
        4,
        4,
      ),
    ).toBe(0);
  });
});
