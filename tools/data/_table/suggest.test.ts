import { describe, expect, it } from "vitest";

import { parseCsv } from "./csv";
import { SALES_CSV } from "./samples";
import { suggestFields } from "./suggest";
import { toTable } from "./table";

describe("suggestFields", () => {
  it("groups the sales sample by city and sums the amount", () => {
    const table = toTable(parseCsv(SALES_CSV).rows, true);
    expect(suggestFields(table)).toEqual({ label: 2, value: 6 });
  });

  it("skips codes with leading zeros and falls back when nothing fits", () => {
    expect(
      suggestFields({
        headers: ["pin", "qty"],
        rows: [["0411"], ["0412"]].map(([pin]) => [pin, "2"]),
      }),
    ).toEqual({
      label: 0,
      value: 1,
    });
    expect(suggestFields({ headers: ["a"], rows: [] })).toEqual({
      label: 0,
      value: null,
    });
  });
});
