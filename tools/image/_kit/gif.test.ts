import { describe, expect, it } from "vitest";

import { Problem } from "./problems";
import { readGif } from "./read-gif";
import { toFrame, writeGif } from "./write-gif";

const size = { width: 6, height: 4 };

/** Makes a picture of one color, see-through in its first dot when asked. */
const makeImage = (color: readonly number[], isClear = false) => {
  const data = new Uint8ClampedArray(size.width * size.height * 4);
  for (let i = 0; i < data.length; i += 4) data.set([...color, 255], i);
  if (isClear) data[3] = 40;
  return { ...size, data };
};

/** Copies bytes into a buffer of their own. */
const bufferOf = (bytes: Uint8Array): ArrayBuffer =>
  bytes.slice().buffer as ArrayBuffer;

const shots = [
  { index: 0, delay: 100 },
  { index: 1, delay: 250 },
  { index: 0, delay: 5 },
];

describe("a GIF", () => {
  const frames = [makeImage([200, 30, 40]), makeImage([10, 220, 90])].map(
    (image) => toFrame(image, 256),
  );

  it("comes back as it was written", () => {
    const gif = readGif(bufferOf(writeGif(frames, shots, 0)));
    expect(gif).toMatchObject({ size, count: 3, plays: 0 });
    expect([...gif.read(0).pixels.subarray(0, 4)]).toEqual([200, 30, 40, 255]);
    expect([...gif.read(1).pixels.subarray(-4)]).toEqual([10, 220, 90, 255]);
    expect([0, 1, 2].map((index) => gif.read(index).delay)).toEqual([
      100, 250, 20,
    ]);
  });

  it("knows how often it plays", () => {
    for (const plays of [0, 1, 3])
      expect(readGif(bufferOf(writeGif(frames, shots, plays))).plays).toBe(
        plays,
      );
  });

  it("keeps see-through dots and clears the frame before", () => {
    const clear = [
      toFrame(makeImage([200, 30, 40], true), 256),
      toFrame(makeImage([0, 0, 0]), 256),
    ];
    const gif = readGif(bufferOf(writeGif(clear, shots, 0)));
    const first = gif.read(0);
    expect(first.after).toBe(2);
    expect(first.pixels[3]).toBe(0);
    expect(first.pixels[7]).toBe(255);
    // Black without a see-through dot must not vanish.
    expect(gif.read(1).pixels[3]).toBe(255);
  });

  it("is refused when it is damaged", () => {
    expect(() => readGif(new Uint8Array(20).buffer)).toThrow();
    const whole = writeGif(frames, shots, 0);
    /** Reads all frames of a file that ends too early. */
    const readCut = (length: number) => {
      const gif = readGif(bufferOf(whole.slice(0, length)));
      for (let i = 0; i < gif.count; i += 1) gif.read(i);
    };
    // Whatever is missing, the visitor gets a sentence and not a fault of the reader.
    for (let length = 1; length < whole.length - 1; length += 1)
      try {
        readCut(length);
      } catch (problem) {
        expect(problem).toBeInstanceOf(Problem);
      }
  });
});
