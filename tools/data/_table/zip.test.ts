import { describe, expect, it } from "vitest";
import { CFB } from "xlsx";

import { crc32, createZip, uniqueNames } from "./zip";

describe("crc32", () => {
  it("matches the standard check value", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });
});

describe("uniqueNames", () => {
  it("numbers repeated names, ignoring case", () => {
    expect(uniqueNames(["a.csv", "A.csv", "a.csv", "b"])).toEqual([
      "a.csv",
      "A (2).csv",
      "a (3).csv",
      "b",
    ]);
  });
});

describe("createZip", () => {
  it("builds an archive that a ZIP reader can open", () => {
    const zip = createZip([
      { name: "one.csv", data: "a,b\n1,2" },
      { name: "two.csv", data: "₹,x" },
    ]);
    const archive = CFB.read(zip, { type: "array" });
    const one = CFB.find(archive, "one.csv");
    const two = CFB.find(archive, "two.csv");
    expect(new TextDecoder().decode(one?.content as Uint8Array)).toBe(
      "a,b\n1,2",
    );
    expect(new TextDecoder().decode(two?.content as Uint8Array)).toBe("₹,x");
  });

  it("writes an empty archive", () => {
    expect(createZip([]).length).toBe(22);
  });
});
