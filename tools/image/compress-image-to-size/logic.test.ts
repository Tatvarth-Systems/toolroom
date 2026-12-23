import { describe, expect, it } from "vitest";

import { readLimit } from "./logic";

describe("readLimit", () => {
  it("stays on the safe side of both kinds of kilobyte", () => {
    expect(readLimit("50", "20", "KB")).toEqual({
      most: 50_000,
      least: 20_480,
      errors: {},
    });
    expect(readLimit("1.5", "", "MB")).toMatchObject({
      most: 1_500_000,
      least: undefined,
    });
  });

  it("waits for a limit", () => {
    expect(readLimit("", "", "KB").most).toBeUndefined();
    expect(readLimit("", "", "KB").errors).toEqual({});
  });

  it("refuses limits that can't work", () => {
    expect(readLimit("0", "", "KB").errors.most).toBeTruthy();
    expect(readLimit("abc", "", "KB").errors.most).toBeTruthy();
    expect(readLimit("50", "50", "KB").errors.least).toBeTruthy();
    expect(readLimit("20", "50", "KB").errors.least).toBeTruthy();
  });
});
