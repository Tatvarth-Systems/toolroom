import { describe, expect, it } from "vitest";

import {
  buildScale,
  exportScale,
  lineHeightFor,
  stepName,
  type ScaleSettings,
} from "./logic";

const settings: ScaleSettings = {
  base: 16,
  ratio: 1.25,
  up: 5,
  down: 2,
  whole: false,
};

describe("buildScale", () => {
  it("multiplies upwards and divides downwards", () => {
    expect(buildScale(settings).map(({ name, size }) => [name, size])).toEqual([
      ["4xl", 48.83],
      ["3xl", 39.06],
      ["2xl", 31.25],
      ["xl", 25],
      ["lg", 20],
      ["base", 16],
      ["sm", 12.8],
      ["xs", 10.24],
    ]);
  });

  it("rounds to whole pixels when asked", () => {
    expect(
      buildScale({ ...settings, whole: true }).map(({ size }) => size),
    ).toEqual([49, 39, 31, 25, 20, 16, 13, 10]);
  });

  it("keeps the phone scale beside it", () => {
    const steps = buildScale({ ...settings, phone: { base: 16, ratio: 1.2 } });
    expect(steps[0]).toMatchObject({ size: 48.83, phone: 39.81 });
    expect(steps.at(-1)).toMatchObject({ size: 10.24, phone: 10.24 });
  });
});

describe("names and line heights", () => {
  it("names steps in both directions", () => {
    expect([-3, -2, -1, 0, 1, 2, 3, 8].map(stepName)).toEqual([
      "2xs",
      "xs",
      "sm",
      "base",
      "lg",
      "xl",
      "2xl",
      "7xl",
    ]);
  });

  it("gets tighter as text grows", () => {
    expect([10, 16, 32, 64, 200].map(lineHeightFor)).toEqual([
      1.7, 1.6, 1.3, 1.1, 1.1,
    ]);
  });
});

describe("exportScale", () => {
  const steps = buildScale({ ...settings, up: 1, down: 0 });

  it("writes each format", () => {
    expect(exportScale(steps, "css", "rem")).toBe(
      ":root {\n  --text-base: 1rem;\n  --leading-base: 1.6;\n  --text-lg: 1.25rem;\n  --leading-lg: 1.5;\n}",
    );
    expect(exportScale(steps, "tailwind", "px")).toContain(
      "--text-lg: 20px;\n  --text-lg--line-height: 1.5;",
    );
    expect(exportScale(steps, "scss", "rem")).toBe(
      '$text: (\n  "base": 1rem,\n  "lg": 1.25rem,\n);',
    );
    expect(JSON.parse(exportScale(steps, "json", "rem")).lg).toEqual({
      fontSize: "1.25rem",
      lineHeight: 1.5,
    });
  });

  it("writes clamp() only for sizes that change", () => {
    const code = exportScale(
      buildScale({
        ...settings,
        up: 1,
        down: 0,
        phone: { base: 16, ratio: 1.125 },
      }),
      "css",
      "rem",
    );
    expect(code).toContain("--text-base: 1rem;");
    expect(code).toMatch(
      /--text-lg: clamp\(1\.125rem, .+rem \+ .+vw, 1\.25rem\);/,
    );
  });
});
