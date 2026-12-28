import { describe, expect, it } from "vitest";

import { parseCsv } from "@/tools/data/_table/csv";
import { toTable } from "@/tools/data/_table/table";

import {
  findChanges,
  findLowRates,
  findNearTop,
  findQuestions,
  readFigure,
  readReport,
  splitBrand,
  suggestLeastSeen,
  sumEntries,
} from "./logic";

/** Reads a report from CSV text. */
const report = (text: string, name = "") =>
  readReport(toTable(parseCsv(text).rows, true), name);

const QUERIES = `Top queries,Clicks,Impressions,CTR,Position
acme tools,60,100,60%,1.1
how to clean copper,10,1000,1%,8.4
copper kettle,5,500,1%,12.2
kettle price,1,5,20%,9`;

describe("readFigure", () => {
  it("reads both ways to write numbers", () => {
    expect(
      ["1,234", "3.5%", "3,5 %", "1.234,5", "12.4", "", "~"].map(readFigure),
    ).toEqual([1234, 3.5, 3.5, 1234.5, 12.4, 0, 0]);
  });
});

describe("readReport", () => {
  it("reads searches", () => {
    const { kind, entries } = report(QUERIES)!;
    expect(kind).toBe("queries");
    expect(entries[1]).toEqual({
      key: "how to clean copper",
      clicks: 10,
      impressions: 1000,
      ctr: 0.01,
      position: 8.4,
    });
  });

  it("recognises pages, dates and other languages", () => {
    expect(
      report(
        "Top pages,Clicks,Impressions,CTR,Position\nhttps://x.example/,1,2,50%,3",
      )!.kind,
    ).toBe("pages");
    const german = report(
      'Häufigste Suchanfragen,Klicks,Impressionen,CTR,Position\nkessel,3,30,10%,"4,5"',
    )!;
    expect(german.entries[0]).toMatchObject({ clicks: 3, position: 4.5 });
  });

  it("reads two periods", () => {
    const { entries } = report(
      "Top queries,Last 3 months Clicks,Previous 3 months Clicks,Last 3 months Impressions,Previous 3 months Impressions,Last 3 months CTR,Previous 3 months CTR,Last 3 months Position,Previous 3 months Position\na,5,9,50,60,10%,15%,4,3\nb,7,2,70,20,10%,10%,5,6",
    )!;
    expect(entries[0].before).toEqual({
      clicks: 9,
      impressions: 60,
      position: 3,
    });
    expect(findChanges(entries).map(({ change }) => change)).toEqual([-4, 5]);
  });

  it("refuses other tables", () => {
    expect(report("name,age\nAsha,30")).toBeUndefined();
  });
});

describe("findings", () => {
  const { entries } = report(QUERIES)!;

  it("lists what is near the top", () => {
    expect(findNearTop(entries, 100).map(({ key }) => key)).toEqual([
      "how to clean copper",
      "copper kettle",
    ]);
  });

  it("compares click rates with the site's own", () => {
    const peers = Array.from(
      { length: 6 },
      (_, index) => `q${index},10,100,10%,${4 + index / 10}`,
    ).join("\n");
    const { entries } = report(
      `Top queries,Clicks,Impressions,CTR,Position\n${peers}\nweak,2,100,2%,4.2`,
    )!;
    expect(findLowRates(entries, 10)).toMatchObject([
      { key: "weak", usual: 0.1, missed: 8 },
    ]);
  });

  it("finds questions in English and Hindi", () => {
    expect(
      findQuestions(
        report(
          "Top queries,Clicks,Impressions,CTR,Position\nhow to x,1,3,1%,1\nगैस कैसे जलाएं,1,2,1%,1\npan card kaise banaye,1,1,1%,1\nhowrah bridge,1,9,1%,1",
        )!.entries,
      ),
    ).toHaveLength(3);
  });

  it("separates the brand", () => {
    const split = splitBrand(entries, "Acme")!;
    expect(split.brand.clicks).toBe(60);
    expect(split.other.count).toBe(3);
    expect(splitBrand(entries, " ")).toBeUndefined();
  });

  it("adds up with a weighted position", () => {
    expect(sumEntries(entries).impressions).toBe(1605);
    expect(sumEntries(entries).position).toBeCloseTo(9.133, 2);
    expect(suggestLeastSeen(entries)).toBeGreaterThanOrEqual(10);
  });
});
