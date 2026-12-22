import { describe, expect, it } from "vitest";

import { parseNumberList } from "./number-list";

describe("parseNumberList", () => {
  it.each([
    ["10,20,30", [10, 20, 30]],
    ["10, 20, 30", [10, 20, 30]],
    ["10 20\n30", [10, 20, 30]],
    ["10;20;30", [10, 20, 30]],
    ["10,200,300", [10, 200, 300]],
    ["1,25,000 2,000", [125000, 2000]],
    ["1,000, 2,000", [1000, 2000]],
    ["₹500\n-4.5\n12%", [500, -4.5, 12]],
    ["", []],
  ])("reads %j", (text, values) =>
    expect(parseNumberList(text)).toEqual({ values, skipped: [] }),
  );

  it("keeps what it couldn't read", () => {
    expect(parseNumberList("12 n/a 15 absent")).toEqual({
      values: [12, 15],
      skipped: ["n/a", "absent"],
    });
  });
});
