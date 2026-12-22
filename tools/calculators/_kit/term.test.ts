import { describe, expect, it } from "vitest";

import { describeMonths, readMonths } from "./term";

describe("terms", () => {
  it("writes months in words", () => {
    expect([1, 12, 28, 25, 0].map(describeMonths)).toEqual([
      "1 month",
      "1 year",
      "2 years 4 months",
      "2 years 1 month",
      "0 months",
    ]);
  });

  it("reads years and months", () => {
    expect(readMonths({ text: "2.5", unit: "years" }, 600).months).toBe(30);
    expect(readMonths({ text: "18", unit: "months" }, 600).months).toBe(18);
    expect(readMonths({ text: "", unit: "years" }, 600)).toEqual({});
    expect(readMonths({ text: "51", unit: "years" }, 600).error).toMatch(/50/);
    expect(readMonths({ text: "0.01", unit: "years" }, 600).error).toMatch(
      /1 month/,
    );
    expect(readMonths({ text: "1.5", unit: "months" }, 600).error).toBeTruthy();
    expect(readMonths({ text: "0", unit: "years" }, 600).error).toBeTruthy();
  });
});
