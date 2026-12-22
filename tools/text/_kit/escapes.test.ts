import { expect, it } from "vitest";

import { readEscapes, writeEscapes } from "./escapes";

it("reads and writes line breaks, tabs and backslashes", () => {
  expect(readEscapes(String.raw`a\nb\tc\\n`)).toBe("a\nb\tc\\n");
  expect(writeEscapes("a\nb\tc\\")).toBe(String.raw`a\nb\tc\\`);
  expect(readEscapes(writeEscapes("x\\ny\n"))).toBe("x\\ny\n");
});
