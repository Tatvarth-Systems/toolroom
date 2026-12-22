import { expect, it } from "vitest";

import { randomBytes, randomIndex, randomString, shuffle } from "./random";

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

it("picks every index about equally often", () => {
  const counts = [0, 0, 0];
  for (let i = 0; i < 30_000; i++) counts[randomIndex(3)]++;
  for (const count of counts)
    expect(Math.abs(count - 10_000)).toBeLessThan(600);
  expect(randomIndex(1)).toBe(0);
  expect(randomIndex(0)).toBe(0);
});

it("shuffles without losing or repeating items", () => {
  const items = Array.from({ length: 50 }, (_, i) => i);
  const shuffled = shuffle(items);
  expect(shuffled).not.toBe(items);
  expect([...shuffled].sort((a, b) => a - b)).toEqual(items);
  // A picker that always takes the last place leaves the order unchanged.
  expect(shuffle([1, 2, 3], (max) => max - 1)).toEqual([1, 2, 3]);
});
