import { expect, it } from "vitest";

import { adviceFor, readOwnWords } from "./logic";

it("splits own words and drops short and repeated ones", () => {
  expect(readOwnWords("Asha, Pune; asha 15 Bruno")).toEqual([
    "asha",
    "pune",
    "bruno",
  ]);
  expect(readOwnWords("  ")).toEqual([]);
});

it("advises by strength and length", () => {
  const weak = adviceFor("cat", { level: 0, weaknesses: [] });
  expect(weak[0]).toContain("Replace it");
  expect(weak[1]).toContain("3 characters");
  const strong = adviceFor("x".repeat(20), { level: 4, weaknesses: [] });
  expect(strong).toHaveLength(1);
  expect(strong[0]).toContain("one account only");
});
