import { describe, expect, it } from "vitest";

import { REAGENTS } from "../_kit/reagents";
import { checkCas, checkDigit, checkList } from "./logic";

describe("checkCas", () => {
  it("works out the example of CAS", () => {
    // 107-07-3 is the example on cas.org.
    expect(checkDigit("10707")).toBe(3);
    expect(checkCas("107-07-3").state).toBe("valid");
  });

  it("accepts every number in the reagent list", () => {
    for (const { cas, name } of REAGENTS)
      expect(checkCas(cas), name).toMatchObject({ state: "valid", name });
  });

  it("reads other dashes, no dashes and leading zeros", () => {
    for (const text of ["7732–18–5", "7732185", "0007732-18-5", " 7732-18-5 "])
      expect(checkCas(text)).toMatchObject({
        state: "valid",
        number: "7732-18-5",
      });
  });

  it("finds a wrong digit and swapped digits", () => {
    expect(checkCas("7732-18-4")).toMatchObject({
      state: "wrong",
      expected: 5,
    });
    expect(checkCas("67-46-1").note).toContain("67-64-1 (Acetone)");
  });

  it("rejects other things", () => {
    for (const text of ["acetone", "1-23-4", "12345678-12-3", "67-64"])
      expect(checkCas(text).state, text).toBe("unreadable");
  });
});

describe("checkList", () => {
  it("picks numbers out of lines and counts repeats", () => {
    const { results } = checkList(
      "Acetone\t67-64-1\nWater 7732-18-5\n67-64-1\n\nfoo",
    );
    expect(results.map(({ number, repeats }) => [number, repeats])).toEqual([
      ["67-64-1", 2],
      ["7732-18-5", 1],
      ["", 1],
    ]);
  });
});
