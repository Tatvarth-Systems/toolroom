import { describe, expect, it } from "vitest";

import { makeDraft } from "../_kit/sample-checks";
import {
  describeFile,
  findAdvice,
  writeReport,
  type Subject,
} from "./describe";
import { inspectPdf } from "./logic";

/** Looks into the sample draft. */
const subject = async (changes: Partial<Subject> = {}): Promise<Subject> => {
  const { name, data } = await makeDraft();
  return {
    name,
    bytes: data.length,
    sizes: [{ width: 595.28, height: 841.89 }],
    letters: [300],
    inspection: await inspectPdf({ source: { file: new Blob([data]) } }),
    ...changes,
  };
};

describe("describeFile", () => {
  it("names paper, dates and protection", async () => {
    const facts = describeFile(await subject()).flatMap((part) => part.facts);
    expect(facts).toEqual(
      expect.arrayContaining([
        { label: "Page size", value: "210 × 297 mm, A4 upright" },
        { label: "Text", value: "on every page" },
        { label: "Encryption", value: "none" },
        { label: "Author", value: "A. Sample" },
      ]),
    );
  });

  it("warns about missing fonts, comments and scans", async () => {
    const texts = findAdvice(await subject({ letters: [0] })).map(
      ({ text }) => text,
    );
    expect(texts.join("\n")).toMatch(/fonts aren't in the file/);
    expect(texts.join("\n")).toMatch(/most likely a scan/);
    expect(texts.join("\n")).toMatch(/Comments can show/);
  });

  it("writes everything as text", async () => {
    const report = writeReport(await subject());
    expect(report).toContain("prices.csv");
    expect(report).toContain("https://www.example.com/");
    expect(report).toContain("Helvetica");
  });
});
