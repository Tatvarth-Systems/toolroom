import { describe, expect, it } from "vitest";

import { jsonFormatter } from "./logic";

describe("jsonFormatter", () => {
  it("returns the input unchanged (replace with real cases)", () => {
    expect(jsonFormatter("hello")).toBe("hello");
  });
});
