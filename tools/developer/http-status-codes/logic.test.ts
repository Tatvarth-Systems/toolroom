import { describe, expect, it } from "vitest";

import { findCodes, STATUS_CODES } from "./logic";

/** Lists the numbers a search finds. */
const find = (query: string, group: Parameters<typeof findCodes>[1] = "all") =>
  findCodes(query, group).map(({ code }) => code);

describe("findCodes", () => {
  it("finds by number, class and words", () => {
    expect(find("404")).toEqual([404]);
    expect(find("52x")).toEqual([520, 521, 522, 523, 524, 525, 526]);
    expect(find("", "3")).toEqual([300, 301, 302, 303, 304, 305, 307, 308]);
    expect(find("too many requests")).toEqual([429]);
    expect(find("CLOUDFLARE timed")).toEqual([522]);
    expect(find("404", "5")).toEqual([]);
  });

  it("lists every code once, in order", () => {
    const codes = STATUS_CODES.map(({ code }) => code);
    expect(codes).toEqual([...new Set(codes)].sort((a, b) => a - b));
  });
});
