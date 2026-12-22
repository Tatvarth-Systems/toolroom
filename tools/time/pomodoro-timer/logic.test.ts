import { describe, expect, it } from "vitest";

import { phaseAfter, setLength } from "./logic";

describe("pomodoro", () => {
  it("takes the long break after a full set", () => {
    expect(
      [1, 2, 3, 4, 5, 8].map((done) => phaseAfter("focus", done, 4)),
    ).toEqual(["short", "short", "short", "long", "short", "long"]);
    expect(phaseAfter("short", 1, 4)).toBe("focus");
    expect(phaseAfter("long", 4, 4)).toBe("focus");
  });

  it("matches the length in the article", () =>
    expect(setLength(25, 5, 15, 4)).toBe(130));
});
