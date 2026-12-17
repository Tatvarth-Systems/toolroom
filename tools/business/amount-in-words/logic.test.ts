import { describe, expect, it } from "vitest";

import { content } from "./content";
import { convertAmount, convertList, MAX_ROWS } from "./logic";

describe("convertAmount", () => {
  it("reads amounts as people type them", () => {
    expect(convertAmount("₹1,20,000.50", "INR", "english", "title").words).toBe(
      "Rupees One Lakh Twenty Thousand and Fifty Paise Only",
    );
  });

  it("writes capitals and Hindi", () => {
    expect(convertAmount("500", "INR", "english", "upper").words).toBe(
      "RUPEES FIVE HUNDRED ONLY",
    );
    expect(convertAmount("500", "INR", "hindi", "title").words).toBe(
      "पाँच सौ रुपये मात्र",
    );
  });

  it.each(["abc", "-5", "99999999999999"])("explains why %s fails", (text) => {
    const row = convertAmount(text, "INR", "english", "title");
    expect(row.words).toBeUndefined();
    expect(row.error).toBeTruthy();
  });
});

describe("convertList", () => {
  it("skips blank lines and stops at the limit", () => {
    expect(
      convertList("1\n\n 2 \n", "INR", "english", "title").rows,
    ).toHaveLength(2);
    const long = convertList(
      "1\n".repeat(MAX_ROWS + 3),
      "INR",
      "english",
      "title",
    );
    expect(long.rows).toHaveLength(MAX_ROWS);
    expect(long.skipped).toBe(3);
  });
});

describe("page examples", () => {
  it("match what the tool writes", () => {
    const table = content.sections.find((section) => section.table)?.table;
    expect(table?.rows.length).toBeGreaterThan(0);
    for (const [figures, words] of table?.rows ?? []) {
      expect(convertAmount(figures, "INR", "english", "title").words).toBe(
        words,
      );
    }
  });
});
