import { describe, expect, it } from "vitest";

import { EXAMS, PASSPORTS } from "./photo-rules";
import { recipeFor, sizeText } from "./target";
import { readTarget } from "./target-fields";

const crop = { x: 0, y: 0, width: 300, height: 100 };

describe("recipeFor", () => {
  it("keeps the exact pixels and stays inside every official range", () => {
    for (const target of [
      ...EXAMS.flatMap(({ files }) => files),
      ...PASSPORTS.map(({ digital }) => digital),
    ]) {
      const { resize, limit } = recipeFor(target, crop);
      expect(resize).toMatchObject({
        width: target.width,
        height: target.height,
      });
      if (!target.least && !target.most) continue;
      expect(limit).toBeDefined();
      expect(limit!.keepPixels).toBe(true);
      if (target.most)
        expect(limit!.most).toBeLessThanOrEqual(target.most * 1000);
      if (target.least)
        expect(limit!.least).toBeGreaterThanOrEqual(target.least * 1024);
    }
  });

  it("has no limit when the form names none", () => {
    expect(recipeFor({ width: 10, height: 10 }, crop).limit).toBeUndefined();
  });
});

it("readTarget keeps a smallest size that stands alone", () => {
  const text = { width: "300", height: "100", least: "100", most: "" };
  const { target, errors } = readTarget(text);
  expect(Object.values(errors).some(Boolean)).toBe(false);
  expect(target).toMatchObject({ least: 100, most: undefined });
  expect(recipeFor(target!, crop).limit?.least).toBe(102_400);
  expect(readTarget({ ...text, least: "" }).target).toEqual({
    width: 300,
    height: 100,
  });
});

it("sizeText names what is known", () => {
  const size = { width: 1, height: 1 };
  expect(sizeText({ ...size, least: 10, most: 20 })).toBe("10 to 20 KB");
  expect(sizeText({ ...size, most: 20 })).toBe("up to 20 KB");
  expect(sizeText({ ...size, least: 50 })).toBe("at least 50 KB");
  expect(sizeText(size)).toBe("");
});
