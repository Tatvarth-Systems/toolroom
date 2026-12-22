import { describe, expect, it } from "vitest";

import { formatList, generateIds, inspectId, type IdOptions } from "./logic";

const BASE: IdOptions = {
  kind: "v4",
  count: 1,
  uppercase: false,
  hyphens: true,
  length: 21,
};
const NOW = Date.UTC(2026, 11, 22, 10, 30, 15, 123);

/** Inspects an ID that must be recognised. */
const inspect = (id: string) => {
  const result = inspectId(id);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

describe("generateIds", () => {
  it("makes valid v4 and v7 UUIDs", () => {
    /** Matches a UUID of one version with the standard variant. */
    const pattern = (version: number) =>
      new RegExp(
        `^[0-9a-f]{8}-[0-9a-f]{4}-${version}[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`,
      );
    for (const id of generateIds({ ...BASE, count: 200 }, NOW))
      expect(id).toMatch(pattern(4));
    for (const id of generateIds({ ...BASE, kind: "v7", count: 200 }, NOW))
      expect(id).toMatch(pattern(7));
  });

  it("stores the time in v7 and ULID, and sorts the batch", () => {
    for (const kind of ["v7", "ulid"] as const) {
      const ids = generateIds({ ...BASE, kind, count: 500 }, NOW);
      expect(inspect(ids[0]).time).toBe(NOW);
      expect(ids).toEqual([...ids].sort());
      expect(new Set(ids).size).toBe(500);
    }
  });

  it("applies the style options and limits the count", () => {
    const [id] = generateIds({ ...BASE, uppercase: true, hyphens: false }, NOW);
    expect(id).toMatch(/^[0-9A-F]{32}$/);
    const [nano] = generateIds({ ...BASE, kind: "nanoid", length: 12 }, NOW);
    expect(nano).toMatch(/^[\w-]{12}$/);
    expect(generateIds({ ...BASE, count: 1e9 }, NOW)).toHaveLength(10_000);
  });
});

describe("inspectId", () => {
  it("reads the RFC 9562 examples, which all hold the same moment", () => {
    // Appendix A: Tuesday, February 22, 2022 2:22:22.00 PM GMT-05:00.
    const time = Date.UTC(2022, 1, 22, 19, 22, 22);
    expect(inspect("C232AB00-9414-11EC-B3C8-9F6BDECED846")).toMatchObject({
      name: "UUID version 1",
      time,
    });
    expect(inspect("1EC9414C-232A-6B00-B3C8-9F6BDECED846").time).toBe(time);
    expect(inspect("{017F22E2-79B0-7CC3-98C4-DC0C0C07398F}").time).toBe(time);
    expect(
      inspect("urn:uuid:919108f7-52d1-4320-9bac-f847db4148a8"),
    ).toMatchObject({ name: "UUID version 4", time: undefined });
  });

  it("reads ULIDs and ObjectIds", () => {
    expect(inspect("01ARZ3NDEKTSV4RRFFQ69G5FAV")).toMatchObject({
      name: "ULID",
      time: 1469922850259,
    });
    expect(inspect("507f1f77bcf86cd799439011")).toMatchObject({
      name: "MongoDB ObjectId",
      time: 1350508407000,
    });
  });

  it("handles special, non-standard and wrong input", () => {
    expect(inspect("00000000-0000-0000-0000-000000000000").name).toBe(
      "Nil UUID",
    );
    expect(inspect("12345678-1234-0234-1234-123456789012").name).toBe(
      "Non-standard UUID",
    );
    expect(inspectId("hello").ok).toBe(false);
  });
});

it("formats lists", () => {
  expect(formatList(["a", "b"], "lines")).toBe("a\nb");
  expect(JSON.parse(formatList(["a", "b"], "json"))).toEqual(["a", "b"]);
  expect(formatList(["a", "b"], "sql")).toBe("'a',\n'b'");
});
