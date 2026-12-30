import { describe, expect, it } from "vitest";

import { calculateSalesTax } from "@/lib/sales-tax";

import { content } from "./content";
import { stateByCode, STATES, totalRate } from "./logic";

describe("STATES", () => {
  it("lists 50 states and DC once each, in order", () => {
    expect(new Set(STATES.map(({ code }) => code)).size).toBe(51);
    const names = STATES.map(({ name }) => name);
    expect(names).toEqual([...names].sort());
  });

  it("has five states without a state tax, and only Alaska with a local one", () => {
    const free = STATES.filter(({ state }) => state === 0);
    expect(free.map(({ code }) => code)).toEqual([
      "AK",
      "DE",
      "MT",
      "NH",
      "OR",
    ]);
    expect(free.filter(({ local }) => local > 0)).toHaveLength(1);
  });

  it("matches the table in the text, with Louisiana highest", () => {
    const { rows } = content.sections.find(({ table }) => table)!.table!;
    expect(rows).toEqual(
      STATES.map(({ name, state, local }) => [
        name,
        `${state}%`,
        `${local}%`,
        `${totalRate(state, local)}%`,
      ]),
    );
    const highest = STATES.toSorted(
      (a, b) => b.state + b.local - a.state - a.local,
    )[0];
    expect(highest.code).toBe("LA");
  });
});

describe("the Texas receipt in the text", () => {
  it("is right both ways", () => {
    const { state, local } = stateByCode("TX");
    const parts = [{ label: "Sales tax", rate: totalRate(state, local) }];
    expect(totalRate(state, local)).toBe(8.2);
    expect(calculateSalesTax({ mode: "add", amount: 80, parts })).toMatchObject(
      { tax: 6.56, total: 86.56 },
    );
    expect(
      calculateSalesTax({ mode: "remove", amount: 86.56, parts }),
    ).toMatchObject({ net: 80, tax: 6.56 });
    expect((86.56 * (1 - 0.082)).toFixed(2)).toBe("79.46");
  });
});
