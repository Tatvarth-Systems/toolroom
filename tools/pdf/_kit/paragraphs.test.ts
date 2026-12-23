import { describe, expect, it } from "vitest";

import { isListTable } from "./paragraphs";

describe("isListTable", () => {
  it("knows a nested list whose words were cut by a column", () => {
    expect(
      isListTable([
        ["1.", "one", ""],
        ["2.", "two", ""],
        ["3.", "three", ""],
        ["", "1.", "four"],
        ["", "2. fi", "ve"],
        ["1.", "one", ""],
        ["2.", "two", ""],
      ]),
    ).toBe(true);
  });

  it("leaves tables alone, also those with numbered rows", () => {
    expect(
      isListTable([
        ["1.", "Rice", "300"],
        ["2.", "Oil", "150"],
      ]),
    ).toBe(false);
    expect(
      isListTable([
        ["1. Rice", "300"],
        ["2. Oil", "150"],
      ]),
    ).toBe(false);
    expect(
      isListTable([
        ["Rice", "300"],
        ["Oil", "150"],
      ]),
    ).toBe(false);
  });
});
