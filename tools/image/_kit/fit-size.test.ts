import { describe, expect, it, vi } from "vitest";

import { fitSize, guessScale, padJpeg } from "./fit-size";

/** Stands in for a codec: size grows with pixels and quality. */
const codec = (full: number) =>
  vi.fn(
    async (scale: number, quality: number) =>
      new Uint8Array(Math.round(full * scale * scale * (quality / 75) ** 2)),
  );

describe("fitSize", () => {
  it("keeps all pixels and raises the quality when there is room", async () => {
    const found = await fitSize(codec(10_000), 1_000_000);
    expect(found).toMatchObject({ scale: 1 });
    expect(found!.quality).toBeGreaterThanOrEqual(92);
  });

  it("comes close to the limit without going over", async () => {
    for (const limit of [20_000, 50_000, 200_000]) {
      const found = await fitSize(codec(3_000_000), limit);
      expect(found!.data.length).toBeLessThanOrEqual(limit);
      expect(found!.data.length).toBeGreaterThan(limit * 0.8);
      expect(found!.quality).toBeGreaterThanOrEqual(75);
    }
  });

  it("grows again when the first guess was too small", async () => {
    const found = await fitSize(codec(3_000_000), 300_000, {
      startScale: 0.05,
    });
    expect(found!.data.length).toBeGreaterThan(200_000);
  });

  it("lowers only the quality when the pixels have to stay", async () => {
    const found = await fitSize(codec(100_000), 40_000, { keepPixels: true });
    expect(found!.scale).toBe(1);
    expect(found!.quality).toBeLessThan(75);
    expect(found!.data.length).toBeGreaterThan(35_000);
  });

  it("gives up when nothing fits", async () => {
    expect(
      await fitSize(codec(10_000_000), 100, { keepPixels: true }),
    ).toBeUndefined();
    expect(await fitSize(async () => new Uint8Array(500), 100)).toBeUndefined();
  });

  it("needs few tries", async () => {
    const write = codec(3_000_000);
    await fitSize(write, 50_000);
    expect(write.mock.calls.length).toBeLessThanOrEqual(12);
  });
});

describe("guessScale", () => {
  it("never enlarges", () => {
    expect(guessScale(10_000, 1_000_000)).toBe(1);
    expect(guessScale(12_000_000, 50_000)).toBeLessThan(0.3);
  });
});

describe("padJpeg", () => {
  const jpeg = Uint8Array.from([
    0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xda, 9, 9, 0xff, 0xd9,
  ]);

  it("reaches the size and keeps the first part in front", () => {
    for (const size of [40, 70_000, 200_000]) {
      const padded = padJpeg(jpeg, size);
      expect(padded).toHaveLength(size);
      expect([...padded.subarray(0, 10)]).toEqual([
        ...jpeg.subarray(0, 8),
        0xff,
        0xfe,
      ]);
      expect([...padded.subarray(-6)]).toEqual([...jpeg.subarray(-6)]);
    }
  });

  it("never falls short, even when only a byte is missing", () => {
    expect(padJpeg(jpeg, 15).length).toBeGreaterThanOrEqual(15);
    expect(padJpeg(jpeg, 14)).toBe(jpeg);
  });
});
