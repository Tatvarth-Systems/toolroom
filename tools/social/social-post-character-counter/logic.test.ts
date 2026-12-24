import { describe, expect, it } from "vitest";

import { TEXT_LIMITS } from "../_kit/platforms";
import { checkAll, countTags } from "./logic";

describe("checkAll", () => {
  it("puts every limit in exactly one list", () => {
    const all = (["posts", "titles", "bios"] as const).flatMap((kind) =>
      checkAll("", kind).map(({ id }) => id),
    );
    expect(all.sort()).toEqual(TEXT_LIMITS.map(({ id }) => id).sort());
  });

  it("counts by the rule of each platform", () => {
    const checks = checkAll("😀".repeat(141), "posts");
    expect(checks.find(({ id }) => id === "x")).toMatchObject({
      used: 282,
      over: 2,
    });
    expect(checks.find(({ id }) => id === "bluesky")).toMatchObject({
      used: 141,
      over: 0,
    });
  });
});

describe("countTags", () => {
  it("counts both kinds", () => {
    expect(countTags("#a #b with @c")).toEqual({ hashtags: 2, mentions: 1 });
  });
});
