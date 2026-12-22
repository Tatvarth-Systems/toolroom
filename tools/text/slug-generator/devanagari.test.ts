import { expect, it } from "vitest";

import { romanizeDevanagari } from "./devanagari";

it.each([
  ["भारत", "bharat"],
  ["नमस्ते", "namaste"],
  ["कमल", "kamal"],
  ["दिल्ली", "dilli"],
  ["मुंबई", "mumbai"],
  ["महाराष्ट्र", "maharashtra"],
  ["हिंदी", "hindi"],
  ["गुजरात", "gujarat"],
  ["पुणे", "pune"],
  ["ज़िंदगी", "zindagi"],
  ["क़िला", "qila"],
  ["और", "aur"],
  ["न", "na"],
  ["२०२६ का बजट", "2026 ka bajat"],
])("writes %s as %s", (hindi, english) => {
  expect(romanizeDevanagari(hindi)).toBe(english);
});

it("leaves other text alone", () => {
  expect(romanizeDevanagari("Top 10 गाने!")).toBe("Top 10 gane!");
});
