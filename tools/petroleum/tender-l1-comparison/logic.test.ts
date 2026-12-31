import { describe, expect, it } from "vitest";

import { awardTender, isWithin, rankBids, type Bid } from "./logic";

/** Makes a bid; m marks an MSE, l a Class-I local supplier, x a refusal. */
const bid = (id: string, price: number, marks = ""): Bid => ({
  id,
  price,
  isMse: marks.includes("m"),
  isLocal: marks.includes("l"),
  refuses: marks.includes("x"),
});
const SPLIT = { quantity: 50, isDivisible: true, isWhole: true };
const ONE = { ...SPLIT, isDivisible: false };

/** Shortens awards to "id quantity". */
const short = (bids: Bid[], rules: typeof SPLIT) =>
  awardTender(bids, rules).map(({ id, quantity }) => `${id} ${quantity}`);

/** The annexure of the memorandum of 18 May 2023. */
const ANNEXURE = [
  bid("A", 100),
  bid("B", 110, "l"),
  bid("C", 112, "m"),
  bid("D", 115, "l"),
  bid("E", 118, "m"),
  bid("F", 120, "ml"),
];

describe("items that can be split", () => {
  it("matches the government's own example", () => {
    expect(short(ANNEXURE, SPLIT)).toEqual(["C 13", "B 19", "A 18"]);
  });

  it("goes to the next local supplier when one refuses", () => {
    const bids = ANNEXURE.map((one) =>
      one.id === "B" ? { ...one, refuses: true } : one,
    );
    expect(short(bids, SPLIT)).toEqual(["C 13", "D 19", "A 18"]);
  });

  it("gives everything to an L1 that is both", () => {
    expect(short([bid("A", 100, "ml"), bid("B", 101, "ml")], SPLIT)).toEqual([
      "A 50",
    ]);
  });

  it("keeps to one preference when L1 has the other", () => {
    expect(
      short([bid("A", 100, "l"), bid("B", 105, "m")], {
        ...SPLIT,
        quantity: 100,
      }),
    ).toEqual(["B 25", "A 75"]);
    expect(short([bid("A", 100, "m"), bid("B", 105, "l")], SPLIT)).toEqual([
      "B 25",
      "A 25",
    ]);
  });

  it("matches the examples in the Goods Manual of 2024", () => {
    const rules = { ...SPLIT, quantity: 100 };
    const bids = (b = "l", c = "m", d = "ml") => [
      bid("A", 100),
      bid("B", 110, b),
      bid("C", 112, c),
      bid("D", 115, d),
    ];
    expect(short(bids(), rules)).toEqual(["C 13", "D 13", "B 37", "A 37"]);
    expect(short(bids("lx"), rules)).toEqual(["C 13", "D 13", "D 37", "A 37"]);
    expect(short(bids("l", "m", "mlx"), rules)).toEqual([
      "C 25",
      "B 38",
      "A 37",
    ]);
  });

  it("stops at the quarter when many MSEs share a few pieces", () => {
    const many = ["B", "C", "D", "E"].map((id) => bid(id, 105, "m"));
    expect(short([bid("A", 100), ...many], { ...SPLIT, quantity: 4 })).toEqual([
      "B 1",
      "A 3",
    ]);
  });

  it("shares the quarter between several MSEs and loses nothing", () => {
    const awards = awardTender(
      [bid("A", 100), bid("B", 105, "m"), bid("C", 108, "m")],
      SPLIT,
    );
    expect(awards.map(({ quantity }) => quantity)).toEqual([7, 7, 36]);
    const tonnes = awardTender(ANNEXURE, { ...SPLIT, isWhole: false });
    expect(tonnes.map(({ quantity }) => quantity)).toEqual([
      12.5, 18.75, 18.75,
    ]);
  });
});

describe("items that can't be split", () => {
  it("asks an MSE that is local first, even if another is lower", () => {
    expect(
      short([bid("A", 100, "l"), bid("B", 105, "m"), bid("C", 114, "ml")], ONE),
    ).toEqual(["C 50"]);
  });

  it("leaves the order with an L1 that has one of the two", () => {
    expect(short([bid("A", 100, "m"), bid("B", 105, "l")], ONE)).toEqual([
      "A 50",
    ]);
    expect(short([bid("A", 100, "l"), bid("B", 105, "m")], ONE)).toEqual([
      "A 50",
    ]);
  });

  it("asks MSEs, then local suppliers, then stays with L1", () => {
    expect(short(ANNEXURE, ONE)).toEqual(["C 50"]);
    const refuse = (ids: string) =>
      ANNEXURE.map((one) => ({ ...one, refuses: ids.includes(one.id) }));
    expect(short(refuse("C"), ONE)).toEqual(["B 50"]);
    expect(short(refuse("CBD"), ONE)).toEqual(["F 50"]);
    expect(short(refuse("CBDF"), ONE)).toEqual(["A 50"]);
  });
});

it("ranks and measures the band", () => {
  expect(rankBids([bid("A", 5), bid("B", 4)]).map(({ id }) => id)).toEqual([
    "B",
    "A",
  ]);
  expect(isWithin(115, 100, 15)).toBe(true);
  expect(isWithin(115.01, 100, 15)).toBe(false);
  expect(awardTender([], SPLIT)).toEqual([]);
});
