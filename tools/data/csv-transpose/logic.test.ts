import { describe, expect, it } from "vitest";

import { transpose } from "./logic";

describe("transpose", () => {
  it("swaps rows and columns", () => {
    expect(
      transpose([
        ["month", "jan", "feb"],
        ["sales", "10", "20"],
      ]),
    ).toEqual([
      ["month", "sales"],
      ["jan", "10"],
      ["feb", "20"],
    ]);
  });

  it("pads ragged rows", () => {
    expect(transpose([["a", "b"], ["c"]])).toEqual([
      ["a", "c"],
      ["b", ""],
    ]);
  });

  it("returns to the original when applied twice", () => {
    const rows = [
      ["1", "2", "3"],
      ["4", "5", "6"],
    ];
    expect(transpose(transpose(rows))).toEqual(rows);
  });

  it("handles empty input", () => {
    expect(transpose([])).toEqual([]);
  });
});
