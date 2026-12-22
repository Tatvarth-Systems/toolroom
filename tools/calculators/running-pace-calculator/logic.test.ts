import { describe, expect, it } from "vitest";

import {
  formatTime,
  KM_PER_MILE,
  predictTime,
  splits,
  toSeconds,
} from "./logic";

describe("pace and time", () => {
  // The table in the article.
  it.each([
    [270, "22:30", "45:00", "1:34:56", "3:09:53"],
    [300, "25:00", "50:00", "1:45:29", "3:30:59"],
    [330, "27:30", "55:00", "1:56:02", "3:52:04"],
    [360, "30:00", "1:00:00", "2:06:35", "4:13:10"],
    [390, "32:30", "1:05:00", "2:17:08", "4:34:16"],
    [420, "35:00", "1:10:00", "2:27:41", "4:55:22"],
    [450, "37:30", "1:15:00", "2:38:14", "5:16:28"],
  ])("at %d seconds per km", (pace, ...times) => {
    expect([5, 10, 21.0975, 42.195].map((km) => formatTime(km * pace))).toEqual(
      times,
    );
  });

  it("matches the paces in the copy", () => {
    expect(formatTime(330 * KM_PER_MILE)).toBe("8:51");
    expect(formatTime(300 * KM_PER_MILE)).toBe("8:03");
    expect(formatTime(7200 / 21.0975)).toBe("5:41");
    expect(formatTime((7200 / 21.0975) * KM_PER_MILE)).toBe("9:09");
    expect(formatTime(341 * 42.195)).toBe("3:59:48");
  });

  it("writes times without a 60 in them", () => {
    expect(formatTime(59.7)).toBe("1:00");
    expect(formatTime(3599.6)).toBe("1:00:00");
    expect(toSeconds(1, 2, 3)).toBe(3723);
  });
});

describe("splits", () => {
  it("ends on the exact distance", () => {
    expect(splits(3, 300).map(({ at }) => at)).toEqual([1, 2, 3]);
    expect(splits(2.5, 300)).toEqual([
      { at: 1, time: 300 },
      { at: 2, time: 600 },
      { at: 2.5, time: 750 },
    ]);
  });

  it("stays short over long distances", () => {
    expect(splits(42.195, 300)).toHaveLength(43);
    expect(splits(1000, 300).length).toBeLessThanOrEqual(51);
  });
});

describe("predictTime", () => {
  it("matches the prediction in the article", () => {
    expect(formatTime(predictTime(3300, 10, 21.0975))).toBe("2:01:21");
    expect(predictTime(3300, 10, 10)).toBe(3300);
  });
});
