import { describe, expect, it } from "vitest";

import { checkThumbnail, titleOver } from "./logic";

const GOOD = {
  width: 1280,
  height: 720,
  format: "JPEG",
  bytes: 400_000,
} as const;

/** Gives only how serious the notes are. */
const levels = (change: Partial<Parameters<typeof checkThumbnail>[0]>) =>
  checkThumbnail({ ...GOOD, ...change }).map(({ level }) => level);

describe("checkThumbnail", () => {
  it("has nothing to say about a good one", () => {
    expect(levels({})).toEqual(["good"]);
  });

  it("tells too small from a little small", () => {
    expect(levels({ width: 480, height: 270 })).toEqual(["problem"]);
    expect(levels({ width: 640, height: 360 })).toEqual(["advice"]);
  });

  it("notices shape, file size and format", () => {
    expect(levels({ height: 1280 })).toEqual(["good", "advice"]);
    expect(levels({ bytes: 60_000_000 })).toEqual(["good", "problem"]);
    expect(levels({ format: "WebP" })).toEqual(["good", "advice"]);
  });
});

describe("titleOver", () => {
  it("counts only what is too much", () => {
    expect(titleOver("a".repeat(100))).toBe(0);
    expect(titleOver("a".repeat(103))).toBe(3);
  });
});
