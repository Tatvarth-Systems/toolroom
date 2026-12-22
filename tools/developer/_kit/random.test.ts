import { expect, it } from "vitest";

import { randomBytes, randomString } from "./random";

it("fills more bytes than one browser call allows", () => {
  const bytes = randomBytes(200_000);
  expect(bytes.length).toBe(200_000);
  expect(new Set(bytes.slice(-1000)).size).toBeGreaterThan(200);
});

it("makes strings of the exact length from the alphabet only", () => {
  const text = randomString([..."abc"], 20_000);
  expect(text).toMatch(/^[abc]{20000}$/);
  // Each letter should appear about 6,667 times; 600 is far beyond chance.
  for (const letter of "abc")
    expect(Math.abs(text.split(letter).length - 1 - 6667)).toBeLessThan(600);
  expect(randomString([], 5)).toBe("");
});
