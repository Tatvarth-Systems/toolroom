import { describe, expect, it } from "vitest";

import { everyNth, nameFrame, suggestColumns } from "./logic";

describe("frames of a GIF", () => {
  it("are chosen in steps", () => {
    expect(everyNth(7, 3)).toEqual([0, 3, 6]);
    expect(everyNth(3, 1)).toEqual([0, 1, 2]);
    expect(everyNth(2, 10)).toEqual([0]);
  });

  it("make a sheet that is about square", () => {
    expect(suggestColumns(16, { width: 100, height: 100 })).toBe(4);
    expect(suggestColumns(16, { width: 200, height: 50 })).toBe(2);
    expect(suggestColumns(1, { width: 50, height: 500 })).toBe(1);
  });

  it("have names that sort in order", () => {
    expect(nameFrame("cat", 0, 120)).toBe("cat-001");
    expect(nameFrame("cat", 8, 9)).toBe("cat-9");
  });
});
