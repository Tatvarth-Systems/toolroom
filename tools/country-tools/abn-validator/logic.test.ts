import { describe, expect, it } from "vitest";

import {
  abnFromNine,
  checkAbn,
  checkAbnList,
  MAX_ABNS,
  passesCheck,
  spaced,
} from "./logic";

describe("checkAbn", () => {
  it("passes the Register's own example, however it is typed", () => {
    for (const text of [
      "51824753556",
      "51 824 753 556",
      "ABN: 51-824-753-556",
      "abn 51 824 753 556",
      "ABN51824753556",
    ]) {
      expect(checkAbn(text)).toEqual({
        abn: "51 824 753 556",
        valid: true,
        lastNine: "824 753 556",
      });
    }
  });

  it("catches every single wrong digit and every swap of neighbours", () => {
    const good = "51824753556";
    for (let index = 0; index < 11; index++) {
      for (let digit = 0; digit < 10; digit++) {
        const text = good.slice(0, index) + digit + good.slice(index + 1);
        expect(passesCheck(text)).toBe(text === good);
      }
      const swapped = [...good];
      [swapped[index], swapped[index + 1]] = [
        swapped[index + 1] ?? "",
        swapped[index],
      ];
      const text = swapped.join("");
      if (index < 10) expect(passesCheck(text)).toBe(text === good);
    }
  });

  it("says what is wrong", () => {
    expect(checkAbn("51 824 753 55").problem).toContain("10 digits");
    expect(checkAbn("5").problem).toContain("1 digit.");
    expect(checkAbn("51 824 753 5S6").problem).toContain("only digits");
    expect(checkAbn("01 824 753 556").problem).toContain("start with 0");
    expect(checkAbn("51 824 753 565").problem).toContain("check digits");
  });

  it("builds the ABN a company would have from nine digits", () => {
    expect(abnFromNine("824753556")).toBe("51824753556");
    expect(checkAbn("824 753 556")).toMatchObject({
      valid: false,
      suggestion: "51 824 753 556",
    });
    for (let nine = 100_000_000; nine < 100_005_000; nine += 37) {
      expect(passesCheck(abnFromNine(String(nine)))).toBe(true);
    }
  });

  it("spaces digits the official way", () => {
    expect(spaced("824753556")).toBe("824 753 556");
  });
});

describe("checkAbnList", () => {
  it("checks a pasted list and marks repeats", () => {
    const report = checkAbnList(
      "51 824 753 556\n51824753556, 12 345 678 901;\n\n",
    );
    expect(report.rows).toHaveLength(3);
    expect(report).toMatchObject({
      validCount: 2,
      repeatedCount: 1,
      skipped: 0,
    });
  });

  it("copes with nothing and with too much", () => {
    expect(checkAbnList("  \n").rows).toEqual([]);
    expect(checkAbnList("1\n".repeat(MAX_ABNS + 3)).skipped).toBe(3);
  });
});
