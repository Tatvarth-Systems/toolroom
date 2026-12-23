import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { makeFile, pageTexts } from "../_kit/fixtures";
import { testSupplies } from "../_marks/test-supplies";
import { numberFiles } from "./logic";
import {
  indexRows,
  nameBates,
  planBates,
  writeBates,
  type BatesSettings,
} from "./plan";

const SIZE = { width: 200, height: 300 };

const SETTINGS: BatesSettings = {
  prefix: "ACME",
  suffix: "",
  digits: 6,
  start: 98,
  spot: "bottom-right",
  note: "",
  noteSpot: "bottom-left",
  look: { font: "sans", size: 9, color: "#000000" },
  margin: { edge: 20, side: 30 },
};

const FILES = [
  { name: "letter.pdf", sizes: [SIZE, SIZE] },
  { name: "bill.pdf", sizes: [SIZE] },
];

describe("planBates", () => {
  it("goes on counting in the next file", () => {
    expect(planBates(FILES, SETTINGS)).toMatchObject([
      { first: "ACME000098", last: "ACME000099", pages: 2 },
      { first: "ACME000100", last: "ACME000100", pages: 1 },
    ]);
  });

  it("adds a note to every page", () => {
    const [file] = planBates(FILES, { ...SETTINGS, note: "CONFIDENTIAL" });
    expect(file.marks[1]).toMatchObject([
      { lines: ["ACME000099"], align: "end" },
      { lines: ["CONFIDENTIAL"], align: "start" },
    ]);
  });
});

it("never cuts a number that has outgrown its digits", () => {
  expect(writeBates(12345, { prefix: "", suffix: "-X", digits: 3 })).toBe(
    "12345-X",
  );
});

it("names files after their numbers", () => {
  const [first, second] = planBates(FILES, SETTINGS);
  expect(nameBates(first, "range")).toBe("ACME000098-ACME000099");
  expect(nameBates(second, "both")).toBe("ACME000100 bill");
  expect(nameBates(second, "same")).toBe("bill");
});

it("lists the files", () => {
  const rows = indexRows(
    planBates(FILES, SETTINGS).map((file) => ({ ...file, savedAs: "x.pdf" })),
  );
  expect(rows[1]).toEqual([
    "letter.pdf",
    "x.pdf",
    "ACME000098",
    "ACME000099",
    "2",
  ]);
});

it("saves every file and the list", async () => {
  const plan = planBates(FILES, SETTINGS);
  const steps: number[] = [];
  const made = await numberFiles(
    {
      files: await Promise.all(
        plan.map(async ({ marks, pages, name }) => ({
          source: { file: await makeFile({ pages }) },
          marks,
          name,
        })),
      ),
      index: "a,b",
    },
    (done) => steps.push(done),
    testSupplies,
  );
  expect(made.map(({ name }) => name)).toEqual([
    "letter.pdf",
    "bill.pdf",
    "bates-index.csv",
  ]);
  expect(steps).toEqual([0, 1, 2]);
  const document = await openDocument({ file: new Blob([made[0].data]) });
  expect(await pageTexts(document)).toEqual(["Page 1", "Page 2"]);
});
