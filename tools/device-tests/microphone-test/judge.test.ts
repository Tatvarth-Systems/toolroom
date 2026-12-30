import { describe, expect, it } from "vitest";

import { judge } from "./judge";

describe("judge", () => {
  it("tells silence, quiet, good and too loud apart", () => {
    expect([-100, -50, -12, 0].map((peak) => judge(peak).title)).toEqual([
      "Nothing is heard",
      "Very quiet",
      "Your microphone works",
      "Too loud",
    ]);
  });
});
