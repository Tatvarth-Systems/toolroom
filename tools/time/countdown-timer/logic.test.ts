import { describe, expect, it } from "vitest";

import { toFields, toMs } from "./logic";

describe("timer fields", () => {
  it("convert both ways", () => {
    expect(toMs(1, 2, 3)).toBe(3_723_000);
    expect(toFields(3_723_000)).toEqual({
      hours: "1",
      minutes: "2",
      seconds: "3",
    });
    expect(toFields(toMs(0, 90, 0))).toEqual({
      hours: "1",
      minutes: "30",
      seconds: "0",
    });
  });
});
