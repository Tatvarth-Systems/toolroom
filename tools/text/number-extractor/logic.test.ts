import { describe, expect, it } from "vitest";

import {
  DEFAULT_NUMBER_OPTIONS,
  extractNumbers,
  numbersCsv,
  numberStats,
  writeNumber,
  writeStat,
  type NumberOptions,
} from "./logic";

/** Extracts with the defaults plus the given changes. */
const extract = (text: string, change: Partial<NumberOptions> = {}) =>
  extractNumbers(text, { ...DEFAULT_NUMBER_OPTIONS, ...change });

const BILL = `Rice 5kg ₹450
Oil 1L ₹1,250.50
Rice 5kg ₹450
Delivery -₹50 off`;

describe("extractNumbers", () => {
  it("totals small and very many numbers", () => {
    expect(numberStats([0.001, 0.002])?.sum).toBe(0.003);
    expect(numberStats([1e-7, 2e-7])?.sum).toBe(3e-7);
    expect(writeStat(0.003)).toBe("0.003");
    expect(writeStat(10 / 3, true)).toBe("3.3333");
    expect(numberStats(Array<number>(300_000).fill(1))).toMatchObject({
      sum: 300_000,
      max: 1,
    });
  });

  it("finds numbers with their lines, written forms and values", () => {
    const { numbers } = extract(BILL);
    expect(numbers.map((n) => [n.value, n.text, n.line])).toEqual([
      [5, "5", 1],
      [450, "₹450", 1],
      [1, "1", 2],
      [1250.5, "₹1,250.50", 2],
      [5, "5", 3],
      [450, "₹450", 3],
      [-50, "-₹50", 4],
    ]);
  });

  it("totals the numbers", () => {
    expect(extract("0.1 and 0.2").stats).toEqual({
      count: 2,
      sum: 0.3,
      average: 0.15,
      min: 0.1,
      max: 0.2,
    });
    expect(extract("none").stats).toBeUndefined();
  });

  it("removes repeats with counts, and sorts", () => {
    const { numbers } = extract("3, 1,000, 1000, 3, 2", {
      unique: true,
      sort: "desc",
    });
    expect(numbers.map((n) => [n.text, n.count])).toEqual([
      ["1,000", 2],
      ["3", 2],
      ["2", 1],
    ]);
  });

  it("can keep numbers joined to letters", () => {
    expect(extract("A4 and H2O").numbers).toEqual([]);
    expect(
      extract("A4 and H2O", { skipJoined: false }).numbers.map((n) => n.value),
    ).toEqual([4, 2]);
  });

  it("reads European style", () => {
    expect(extract("1.234,5 und 2,5", { style: "comma" }).stats?.sum).toBe(
      1237,
    );
  });
});

describe("writeNumber", () => {
  it("writes plain values or the original text", () => {
    const number = { value: 125000, text: "₹1,25,000", line: 1, count: 1 };
    expect(writeNumber(number, false)).toBe("₹1,25,000");
    expect(writeNumber(number, true)).toBe("125000");
  });
});

describe("numberStats", () => {
  it("handles negative numbers", () => {
    expect(numberStats([-5, 10])).toMatchObject({ sum: 5, min: -5, max: 10 });
  });
});

describe("numbersCsv", () => {
  it("adds a count column when repeats are merged", () => {
    expect(numbersCsv([{ value: 3, text: "3", line: 1, count: 2 }], true)).toBe(
      '"Number","As written","First on line","Times found"\r\n"3","3","1","2"',
    );
  });
});
