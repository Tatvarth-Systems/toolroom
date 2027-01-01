import { describe, expect, it } from "vitest";

import { Problem } from "./problems";
import { readTiff } from "./tiff";

type Tag = [id: number, value: number];

/** Writes a TIFF of 8-bit pages, two pixels wide and one high. */
const tiff = (
  ...pages: { colors: number; pixels: number[]; tags?: Tag[] }[]
): ArrayBuffer => {
  const parts: number[] = [];
  /** Writes a number in little-endian order. */
  const put = (value: number, size: number) => {
    for (let i = 0; i < size; i += 1) parts.push((value >> (8 * i)) & 255);
  };
  parts.push(0x49, 0x49, 42, 0);
  for (const { colors, pixels, tags = [] } of pages) {
    const start = parts.length + 4;
    put(start + pixels.length, 4);
    parts.push(...pixels);
    const all = new Map<number, number>([
      [256, 2],
      [257, 1],
      [258, 8],
      [259, 1],
      [262, colors === 1 ? 1 : colors === 4 ? 5 : 2],
      [273, start],
      [277, colors],
      [278, 1],
      [279, pixels.length],
      ...tags,
    ]);
    put(all.size, 2);
    for (const [id, value] of [...all].sort(([a], [b]) => a - b)) {
      put(id, 2);
      put(4, 2);
      put(1, 4);
      put(value, 4);
    }
  }
  put(0, 4);
  return Uint8Array.from(parts).buffer;
};

describe("readTiff", () => {
  it("reads every page of a file", async () => {
    const file = tiff(
      { colors: 1, pixels: [0, 200] },
      { colors: 3, pixels: [1, 2, 3, 4, 5, 6] },
    );
    const first = await readTiff(file);
    expect(first).toMatchObject({ pages: 2, width: 2, height: 1 });
    expect([...first.data]).toEqual([0, 0, 0, 255, 200, 200, 200, 255]);
    const second = await readTiff(file, 1);
    expect([...second.data]).toEqual([1, 2, 3, 255, 4, 5, 6, 255]);
  });

  it("skips small previews", async () => {
    const file = tiff(
      { colors: 1, pixels: [9, 9], tags: [[254, 1]] },
      { colors: 1, pixels: [7, 7] },
    );
    const read = await readTiff(file);
    expect(read.pages).toBe(1);
    expect(read.data[0]).toBe(7);
  });

  it("mixes printing inks", async () => {
    const { data } = await readTiff(
      tiff({ colors: 4, pixels: [0, 0, 0, 0, 0, 255, 255, 0] }),
    );
    expect([...data]).toEqual([255, 255, 255, 255, 255, 0, 0, 255]);
  });

  it("turns a page the right way up", async () => {
    const read = await readTiff(
      tiff({ colors: 1, pixels: [1, 2], tags: [[274, 6]] }),
    );
    expect(read).toMatchObject({ width: 1, height: 2 });
  });

  it("says what it can't read", async () => {
    const layers = tiff({
      colors: 3,
      pixels: [1, 2, 3, 4, 5, 6],
      tags: [[284, 2]],
    });
    await expect(readTiff(layers)).rejects.toThrow(Problem);
    const lab = { colors: 3, pixels: [1, 2, 3, 4, 5, 6] };
    await expect(readTiff(tiff({ ...lab, tags: [[262, 8]] }))).rejects.toThrow(
      "Lab",
    );
    const packed = { colors: 4, pixels: [1, 2, 3, 4, 5, 6, 7, 8] };
    await expect(
      readTiff(tiff({ ...packed, tags: [[259, 7]] })),
    ).rejects.toThrow("JPEG");
    await expect(
      readTiff(tiff({ colors: 1, pixels: [1, 2] }), 5),
    ).rejects.toThrow(Problem);
  });
});
