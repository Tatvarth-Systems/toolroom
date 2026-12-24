import { describe, expect, it } from "vitest";

import { collectTags, makeTags } from "./logic";

describe("makeTags", () => {
  it("joins phrases and drops repeats", () => {
    expect(
      makeTags("home baking, small business\nHome Baking", "camel"),
    ).toEqual({
      tags: ["#HomeBaking", "#SmallBusiness"],
      repeats: 1,
      digitsOnly: [],
    });
  });
  it("cleans tags in any form", () => {
    expect(makeTags("#one #two#three", "keep").tags).toEqual([
      "#one",
      "#two",
      "#three",
    ]);
    expect(makeTags("don't stop, rock & roll", "camel").tags).toEqual([
      "#DontStop",
      "#RockAndRoll",
    ]);
    expect(makeTags("iPhone photos", "lower").tags).toEqual(["#iphonephotos"]);
    expect(makeTags("शुभ दिवाली", "camel").tags).toEqual(["#शुभदिवाली"]);
  });
  it("points out tags of digits only", () => {
    expect(makeTags("2026", "camel").digitsOnly).toEqual(["#2026"]);
  });
  it("makes nothing of nothing", () => {
    expect(makeTags(" , \n #", "camel").tags).toEqual([]);
  });
});

describe("collectTags", () => {
  it("counts tags whatever their case, the most used first", () => {
    const found = collectTags("@ana #b #Food #food", "both");
    expect(found.map(({ value, count }) => [value, count])).toEqual([
      ["#Food", 2],
      ["@ana", 1],
      ["#b", 1],
    ]);
    expect(collectTags("@ana #b", "mentions")).toHaveLength(1);
  });
});
