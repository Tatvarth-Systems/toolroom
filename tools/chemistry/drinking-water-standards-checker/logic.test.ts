import { describe, expect, it } from "vitest";

import { parameterOf, PARAMETERS, STANDARDS, type StandardId } from "./limits";
import {
  compareGroups,
  compareReading,
  formsOf,
  readReading,
  toLimitUnit,
  writeLimit,
} from "./logic";

/** Compares a typed figure in the unit of the limits. */
const compare = (
  id: string,
  standard: StandardId,
  text: string,
  magnesium?: number,
) =>
  compareReading(
    parameterOf(id),
    standard,
    readReading(text).reading!,
    magnesium,
  );

describe("limits", () => {
  it("lists every parameter once, each with at least one limit", () => {
    expect(new Set(PARAMETERS.map(({ id }) => id)).size).toBe(
      PARAMETERS.length,
    );
    for (const { id, limits } of PARAMETERS) {
      expect(Object.keys(limits).length, id).toBeGreaterThan(0);
      for (const { min, max, relaxed } of Object.values(limits)) {
        expect(max, id).toBeDefined();
        if (min !== undefined) expect(min, id).toBeLessThan(max!);
        if (relaxed !== undefined) expect(relaxed, id).toBeGreaterThan(max!);
      }
    }
  });

  it("holds the changes of the four Indian amendments", () => {
    /** Reads one of India's limits. */
    const india = (id: string) => parameterOf(id).limits.is;
    expect(india("iron")).toMatchObject({ max: 1 });
    expect(india("arsenic")).toEqual({ max: 0.01 });
    expect(india("boron")).toEqual({ max: 0.5, relaxed: 2.4 });
    expect(india("oil")).toEqual({ max: 1 });
    expect(india("uranium")).toEqual({ max: 0.03 });
    // Fluoride stays as it was, whatever some summaries of Amendment 1 say.
    expect(india("fluoride")).toEqual({ max: 1, relaxed: 1.5 });
  });
});

describe("comparing", () => {
  it("passes a figure at the limit, also when typed in µg/L", () => {
    expect(compare("lead", "is", "0.01")).toBe("within");
    expect(compare("lead", "is", "0.0101")).toBe("outside");
    const micro = formsOf(parameterOf("cadmium"))[1].size;
    const reading = toLimitUnit({ value: 3, isBelow: false }, micro);
    expect(reading.value).toBe(0.003);
    expect(compareReading(parameterOf("cadmium"), "is", reading)).toBe(
      "within",
    );
  });

  it("knows India's second limit", () => {
    expect(compare("tds", "is", "500")).toBe("within");
    expect(compare("tds", "is", "1200")).toBe("relaxed");
    expect(compare("tds", "is", "2001")).toBe("outside");
    expect(compare("arsenic", "is", "0.03")).toBe("outside");
  });

  it("stretches sulphate only with little magnesium", () => {
    expect(compare("sulfate", "is", "350")).toBe("relaxed");
    expect(compare("sulfate", "is", "350", 30)).toBe("relaxed");
    expect(compare("sulfate", "is", "350", 31)).toBe("outside");
  });

  it("checks both ends of a range", () => {
    expect(compare("ph", "is", "6.4")).toBe("outside");
    expect(compare("ph", "is", "8.6")).toBe("outside");
    expect(compare("ph", "eu", "8.6")).toBe("within");
    expect(compare("chlorine", "is", "<0.1")).toBe("outside");
    expect(compare("chlorine", "is", "<0.5")).toBe("unknown");
  });

  it("reads figures below detection with care", () => {
    expect(compare("lead", "is", "<0.005")).toBe("within");
    expect(compare("lead", "is", "< 0.05")).toBe("unknown");
    expect(compare("ecoli", "who", "<1")).toBe("within");
    expect(compare("ecoli", "who", "<2")).toBe("unknown");
    expect(compare("ecoli", "epa", "0")).toBe("none");
  });

  it("explains words that aren't figures", () => {
    expect(readReading("BDL").error).toMatch(/detection limit/);
    expect(readReading("abc").error).toMatch(/number/);
    expect(readReading("-1").error).toMatch(/negative/);
    expect(readReading("<0").error).toMatch(/detection limit/);
    expect(readReading(" ")).toEqual({});
  });

  it("turns nitrogen into nitrate for the US limit", () => {
    const nitrate = parameterOf("nitrate");
    const asNitrogen = nitrate.forms![1].size;
    /** Compares a nitrogen figure with the US limit. */
    const check = (value: number) =>
      compareReading(
        nitrate,
        "epa",
        toLimitUnit({ value, isBelow: false }, asNitrogen),
      );
    expect(check(10)).toBe("within");
    expect(check(10.1)).toBe("outside");
    expect(compare("nitrate", "epa", "45")).toBe("outside");
  });

  it("writes limits as people read them", () => {
    /** Writes the four limits of a parameter. */
    const row = (id: string) =>
      STANDARDS.map(({ value }) => writeLimit(parameterOf(id), value));
    expect(row("ph")).toEqual(["6.5–8.5", "–", "6.5–8.5", "6.5–9.5"]);
    expect(row("nitrate")).toEqual(["45", "50", "44.3", "50"]);
    expect(row("nitrite")).toEqual(["–", "3", "3.28", "0.5"]);
    expect(row("mercury")).toEqual(["0.001", "0.006", "0.002", "0.001"]);
    expect(row("tds")).toEqual(["500 (2,000)", "–", "500", "–"]);
    expect(row("lead")[2]).toBe("0.015");
  });
});

describe("groups", () => {
  /** Builds a list of exact figures. */
  const list = (values: Record<string, number>) =>
    Object.entries(values).map(([id, value]) => ({
      id,
      reading: { value, isBelow: false },
    }));

  it("adds nitrate and nitrite", () => {
    expect(
      compareGroups(list({ nitrate: 40, nitrite: 1 }), "who"),
    ).toHaveLength(1);
    expect(compareGroups(list({ nitrate: 25, nitrite: 1.5 }), "who")).toEqual(
      [],
    );
    expect(compareGroups(list({ nitrate: 40, nitrite: 1 }), "is")).toEqual([]);
    expect(compareGroups(list({ nitrate: 60 }), "who")).toEqual([]);
  });

  it("adds trihalomethanes, as shares for WHO and as a total elsewhere", () => {
    const found = list({ chloroform: 0.06, bromodichloromethane: 0.05 });
    expect(compareGroups(found, "who")).toHaveLength(1);
    expect(compareGroups(found, "epa")).toHaveLength(1);
    expect(compareGroups(found, "eu")).toHaveLength(1);
    expect(compareGroups(found, "is")).toEqual([]);
  });
});
