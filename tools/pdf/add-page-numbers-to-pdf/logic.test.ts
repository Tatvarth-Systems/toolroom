import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { makeFile } from "../_kit/fixtures";
import { name } from "../_kit/structure";
import { testSupplies } from "../_marks/test-supplies";
import { numberPdf, type Labels } from "./logic";
import { planNumbers, writeNumber, type NumberSettings } from "./plan";

const SIZE = { width: 200, height: 300 };

const SETTINGS: NumberSettings = {
  pages: [0, 1, 2],
  start: 1,
  style: "1",
  template: "{n}",
  spot: "bottom-center",
  mirrored: false,
  margin: { edge: 20, side: 30 },
  look: { font: "sans", size: 10, color: "#000000" },
};

/** Plans numbers for a file with five pages and lists what is written on each. */
const texts = (settings: Partial<NumberSettings>) =>
  [...planNumbers(Array(5).fill(SIZE), { ...SETTINGS, ...settings })].map(
    ([page, [mark]]) => [page, mark.kind === "text" && mark.lines[0]],
  );

describe("writeNumber", () => {
  it.each([
    [4, "i", "iv"],
    [1994, "I", "MCMXCIV"],
    [7, "01", "07"],
    [120, "01", "120"],
    [26, "a", "z"],
    [28, "a", "bb"],
    [0, "i", "0"],
  ] as const)("writes %i as %s", (number, style, expected) => {
    expect(writeNumber(number, style)).toBe(expected);
  });
});

describe("planNumbers", () => {
  it("starts after a cover", () => {
    expect(texts({ pages: [1, 2, 3, 4] })).toEqual([
      [1, "1"],
      [2, "2"],
      [3, "3"],
      [4, "4"],
    ]);
  });

  it("counts a page that is left out in the middle", () => {
    expect(
      texts({ pages: [0, 1, 3], template: "Page {n} of {total}" }),
    ).toEqual([
      [0, "Page 1 of 4"],
      [1, "Page 2 of 4"],
      [3, "Page 4 of 4"],
    ]);
  });

  it("goes on from another file", () => {
    expect(texts({ start: 41 })[0]).toEqual([0, "41"]);
  });

  it("changes sides on every second page", () => {
    const plan = planNumbers(Array(3).fill(SIZE), {
      ...SETTINGS,
      spot: "bottom-right",
      mirrored: true,
    });
    expect([...plan.values()].map(([mark]) => mark)).toMatchObject([
      { x: 170, align: "end" },
      { x: 30, align: "start" },
      { x: 170, align: "end" },
    ]);
  });

  it("goes by the sheet, also when the cover has no number", () => {
    const plan = planNumbers(Array(3).fill(SIZE), {
      ...SETTINGS,
      pages: [1, 2],
      spot: "bottom-right",
      mirrored: true,
    });
    expect([...plan.values()].map(([mark]) => mark)).toMatchObject([
      { x: 30, align: "start" },
      { x: 170, align: "end" },
    ]);
  });
});

it("keeps the numbers of an earlier round, and can begin with 0", async () => {
  /** Writes the numbers of one round and returns the file with its list of numbers. */
  const number = async (file: Blob, labels: Labels) => {
    const [{ data }] = await numberPdf(
      { source: { file }, stamps: [], name: "out.pdf", labels },
      undefined,
      testSupplies,
    );
    const made = new Blob([data]);
    const document = await openDocument({ file: made });
    const list = document.catalog.lookup(name("PageLabels"))!.toString();
    return { made, list: list.replace(/\s+/g, " ") };
  };
  const first = await number(await makeFile({ pages: 4 }), {
    page: 0,
    start: 1,
    style: "i",
  });
  const second = await number(first.made, { page: 2, start: 1, style: "1" });
  expect(second.list).toMatch(
    /Nums \[ 0 << \/S \/r \/St 1 >> 2 << \/S \/D \/St 1 >> \]/,
  );
  const zero = await number(first.made, { page: 0, start: 0, style: "1" });
  expect(zero.list).toMatch(
    /Nums \[ 0 << \/P <FEFF0030> >> 1 << \/S \/D \/St 1 >> \]/,
  );
});

it("tells PDF readers the numbers", async () => {
  const [{ data }] = await numberPdf(
    {
      source: { file: await makeFile({ pages: 3 }) },
      stamps: [],
      name: "out.pdf",
      labels: { page: 1, start: 5, style: "i" },
    },
    undefined,
    testSupplies,
  );
  const document = await openDocument({ file: new Blob([data]) });
  const labels = document.catalog.lookup(name("PageLabels"))!.toString();
  expect(labels.replace(/\s+/g, " ")).toMatch(
    /Nums \[ 0 << \/P <FEFF> >> 1 << \/S \/r \/St 5 >> \]/,
  );
});
