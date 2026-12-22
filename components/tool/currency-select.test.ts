import { describe, expect, it } from "vitest";

import { formatRounded, spokenAmount } from "./currency-select";

describe("money for reading", () => {
  it("rounds large amounts and keeps small ones exact", () => {
    expect(formatRounded(43391.16, "INR")).toBe("₹43,391");
    expect(formatRounded(579.963, "INR")).toBe("₹579.96");
    expect(formatRounded(1234567.8, "USD")).toBe("$1,234,568");
  });

  it("speaks amounts in the currency's own scale", () => {
    expect(spokenAmount(11616950, "INR")).toBe("About 1.16 crore");
    expect(spokenAmount(4995740, "INR")).toBe("About 49.96 lakh");
    expect(spokenAmount(2500000, "USD")).toBe("About 2.5 million");
    expect(spokenAmount(99999, "INR")).toBeUndefined();
  });
});
