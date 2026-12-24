import { describe, expect, it } from "vitest";

import type { Block } from "./blocks";
import { cutToLength, PIECE, silence } from "./sound-tools";

/** Puts all pieces of the first channel together. */
const collect = async (blocks: AsyncIterable<Block>): Promise<number[]> => {
  const all: number[] = [];
  for await (const [samples] of blocks) all.push(...samples);
  return all;
};

/** Makes rising numbers in pieces of a size. */
function* count(total: number, size: number): Generator<Block> {
  for (let at = 0; at < total; at += size)
    yield [
      Float32Array.from(
        { length: Math.min(size, total - at) },
        (_, index) => at + index,
      ),
    ];
}

describe("cutToLength", () => {
  it.each([1, 700, PIECE, 10_000])(
    "keeps every sample in order from pieces of %i",
    async (size) => {
      const total = PIECE * 2 + 10;
      const all = await collect(cutToLength(count(total, size), total, 1));
      expect(all).toHaveLength(total);
      expect(all.every((value, index) => value === index)).toBe(true);
    },
  );

  it("cuts what is too long and fills what is too short", async () => {
    expect(await collect(cutToLength(count(9000, 1000), 5000, 1))).toHaveLength(
      5000,
    );
    const filled = await collect(cutToLength(count(10, 4), 9000, 1));
    expect(filled).toHaveLength(9000);
    expect(filled.slice(8, 12)).toEqual([8, 9, 0, 0]);
  });

  it("gives nothing for no length", async () => {
    expect(await collect(cutToLength(count(10, 4), 0, 1))).toEqual([]);
  });
});

describe("silence", () => {
  it("has the exact length", () => {
    const pieces = [...silence(PIECE + 5, 2)];
    expect(pieces.map(([left]) => left.length)).toEqual([PIECE, 5]);
    expect(pieces[0]).toHaveLength(2);
  });
});
