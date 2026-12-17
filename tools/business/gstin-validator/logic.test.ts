import { describe, expect, it } from "vitest";

import { checkGstinList, MAX_GSTINS, reportToCsv } from "./logic";

const GOOD = "27AAPFU0939F1ZV";

describe("checkGstinList", () => {
  it("checks one number per line and ignores blank lines", () => {
    const report = checkGstinList(`${GOOD}\n\n27AAPFU0939F1ZA\n`);
    expect(report.rows).toHaveLength(2);
    expect(report.validCount).toBe(1);
  });

  it("splits on commas, semicolons and tabs but not on spaces", () => {
    expect(
      checkGstinList(`${GOOD}, ${GOOD};${GOOD}\t${GOOD}`).rows,
    ).toHaveLength(4);
    expect(checkGstinList("27 AAPFU0939F 1ZV").validCount).toBe(1);
  });

  it("marks repeats whatever way they were typed", () => {
    const report = checkGstinList(`${GOOD}\n27-aapfu0939f-1zv`);
    expect(report.rows.map((row) => row.repeated)).toEqual([false, true]);
    expect(report.repeatedCount).toBe(1);
  });

  it("stops at the limit and says how many were left out", () => {
    const report = checkGstinList(`${GOOD}\n`.repeat(MAX_GSTINS + 3));
    expect(report.rows).toHaveLength(MAX_GSTINS);
    expect(report.skipped).toBe(3);
  });

  it("gives an empty report for blank text", () => {
    expect(checkGstinList("  \n ").rows).toEqual([]);
  });
});

describe("reportToCsv", () => {
  it("writes a header and one quoted line per number", () => {
    const lines = reportToCsv(checkGstinList(GOOD).rows).split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toBe(
      `"${GOOD}","Valid format","Maharashtra","AAPFU0939F","","",""`,
    );
  });

  it("stops pasted text from running as a spreadsheet formula", () => {
    const csv = reportToCsv(checkGstinList('=HYPERLINK("x")').rows);
    expect(csv).toContain(`"'=HYPERLINK(""X"")"`);
  });
});
