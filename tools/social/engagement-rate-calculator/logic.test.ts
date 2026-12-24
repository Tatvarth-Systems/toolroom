import { describe, expect, it } from "vitest";

import { comparePosts, engagementRate, interactionsFor } from "./logic";

describe("engagementRate", () => {
  it("divides interactions by the audience", () => {
    expect(engagementRate(480, 12_000)).toBeCloseTo(4);
    expect(engagementRate(480, 8_000)).toBeCloseTo(6);
  });

  it("gives nothing without an audience", () => {
    expect(engagementRate(480, undefined)).toBeUndefined();
    expect(engagementRate(480, 0)).toBeUndefined();
  });
});

describe("interactionsFor", () => {
  it("rounds up to a whole interaction", () => {
    expect(interactionsFor(3, 100)).toBe(3);
    expect(interactionsFor(2.5, 1_010)).toBe(26);
    expect(interactionsFor(0, 100)).toBe(0);
  });
});

describe("comparePosts", () => {
  const posts = [
    { name: "A", interactions: 30, audience: 1_000 },
    { name: "Viral", interactions: 9_000, audience: 100_000 },
    { name: "B", interactions: 20, audience: 1_000 },
  ];

  it("ranks posts and keeps the median apart from the overall rate", () => {
    const result = comparePosts(posts);
    expect(result?.ranked.map(({ name }) => name)).toEqual(["Viral", "A", "B"]);
    expect(result?.median).toBeCloseTo(3);
    expect(result?.overall).toBeCloseTo((9_050 / 102_000) * 100);
  });

  it("takes the mean of the two in the middle of an even number", () => {
    expect(comparePosts([posts[0], posts[2]])?.median).toBeCloseTo(2.5);
  });

  it("leaves out posts without an audience", () => {
    expect(
      comparePosts([{ name: "C", interactions: 5, audience: 0 }]),
    ).toBeUndefined();
  });
});
