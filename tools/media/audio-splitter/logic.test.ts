import { describe, expect, it } from "vitest";

import { cutsInPauses } from "./logic";

const PAUSES = [
  { start: 0, end: 2 },
  { start: 10, end: 12 },
  { start: 14, end: 15 },
  { start: 40, end: 44 },
  { start: 58, end: 60 },
];

describe("cutsInPauses", () => {
  it("cuts in the middle of pauses, but not at the ends", () => {
    expect(cutsInPauses(PAUSES, 60, 1)).toEqual([11, 14.5, 42]);
  });

  it("keeps parts from getting too short", () => {
    expect(cutsInPauses(PAUSES, 60, 5)).toEqual([11, 42]);
    expect(cutsInPauses(PAUSES, 60, 20)).toEqual([]);
  });

  it("finds nothing without pauses", () => {
    expect(cutsInPauses([], 60, 0)).toEqual([]);
  });
});
