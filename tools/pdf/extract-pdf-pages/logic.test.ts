import { expect, it } from "vitest";

import { extractSuffix, orderPages, singlePageName } from "./logic";

it("names files after their pages while that stays short", () => {
  expect(extractSuffix([0, 1, 2, 6])).toBe("pages-1-3,7");
  expect(extractSuffix([])).toBe("pages");
  expect(
    extractSuffix(Array.from({ length: 40 }, (_, index) => index * 2)),
  ).toBe("pages");
});

it("keeps the typed order only when asked", () => {
  expect(orderPages([4, 0, 2], false)).toEqual([0, 2, 4]);
  expect(orderPages([4, 0, 2], true)).toEqual([4, 0, 2]);
});

it("pads page numbers so files sort in page order", () => {
  expect(singlePageName("Report.pdf", 6, 120)).toBe("Report-page-007.pdf");
  expect(singlePageName("Report.pdf", 0, 9)).toBe("Report-page-1.pdf");
});
