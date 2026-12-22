import { expect, it } from "vitest";

import {
  describe as explain,
  formatOffset,
  steadyValues,
  type Reading,
} from "./logic";

const READING: Reading = {
  agent:
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
  languages: ["en-IN", "hi"],
  zone: "Asia/Kolkata",
  offset: -330,
  screen: { width: 1920, height: 1080, depth: 24, ratio: 1.100000023841858 },
  window: { width: 1200, height: 800 },
  touch: 0,
  fonts: [],
  dark: true,
  lessMotion: false,
  cookies: true,
  optOut: false,
  referrer: "",
};

it("writes offsets", () => {
  expect([-330, 0, 210].map(formatOffset)).toEqual([
    "UTC+05:30",
    "UTC+00:00",
    "UTC−03:30",
  ]);
});

it("explains what is there and leaves out what the browser doesn't offer", () => {
  const items = explain(READING).flatMap((group) => group.items);
  /** Returns the value beside a label. */
  const value = (label: string) =>
    items.find((item) => item.label === label)?.value;
  expect(value("Time zone")).toBe("Asia/Kolkata (UTC+05:30)");
  expect(value("Browser")).toMatch(/^Chrome 140/);
  expect(value("Screen")).toBe("1920 × 1080, 24 bit, scale 1.1");
  expect(value("Memory")).toBeUndefined();
  expect(value("Came from")).toBe("Not told");
  expect(items.every((item) => item.value && item.why)).toBe(true);
});

it("keeps the code when only the window changes", () => {
  const smaller = {
    ...READING,
    window: { width: 1, height: 1 },
    referrer: "x",
  };
  expect(steadyValues(smaller)).toBe(steadyValues(READING));
  expect(steadyValues({ ...READING, cores: 4 })).not.toBe(
    steadyValues(READING),
  );
});
