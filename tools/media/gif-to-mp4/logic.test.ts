import { describe, expect, it } from "vitest";

import { MOST_TURNS, turnsFor, videoSize } from "./logic";

describe("turnsFor", () => {
  it("plays until the video is long enough", () => {
    expect(turnsFor(2, 0)).toBe(1);
    expect(turnsFor(2, 3)).toBe(2);
    expect(turnsFor(1.5, 3)).toBe(2);
    expect(turnsFor(0.1, 60)).toBe(600);
    expect(turnsFor(0.05, 60)).toBe(MOST_TURNS);
  });
});

describe("videoSize", () => {
  it("makes sides even and only ever enlarges", () => {
    expect(videoSize({ width: 251, height: 133 })).toEqual({
      width: 252,
      height: 134,
    });
    expect(videoSize({ width: 200, height: 100 }, 720)).toEqual({
      width: 1440,
      height: 720,
    });
    expect(videoSize({ width: 2000, height: 1000 }, 720).height).toBe(1000);
  });
});
