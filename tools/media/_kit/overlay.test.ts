import { expect, it } from "vitest";

import { cornerAt } from "./overlay";

it("sends a mark from corner to corner", () => {
  expect([0, 9.9, 10, 25, 39, 40].map((time) => cornerAt(time, 10))).toEqual([
    "bottom-right",
    "bottom-right",
    "top-left",
    "top-right",
    "bottom-left",
    "bottom-right",
  ]);
});
