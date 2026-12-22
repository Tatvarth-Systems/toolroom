import { describe, expect, it } from "vitest";

import {
  bumpVersion,
  checkVersions,
  compareVersions,
  readRange,
  readVersion,
} from "./logic";

/** Reads a version that must be valid. */
const version = (text: string) => {
  const result = readVersion(text);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

/** Returns a range in words, or the error. */
const words = (text: string) => {
  const result = readRange(text);
  return result.ok ? result.value.words : result.error;
};

describe("versions", () => {
  it("reads versions and suggests a full one", () => {
    expect(version("v1.2.3-beta.1+7").version).toBe("1.2.3-beta.1");
    expect(readVersion("1.2")).toEqual({
      ok: false,
      error: '"1.2" isn\'t a full version. Did you mean 1.2.0?',
    });
    expect(readVersion("x").ok).toBe(false);
  });

  it("bumps versions", () => {
    expect(bumpVersion(version("1.4.2"), "")).toEqual({
      patch: "1.4.3",
      minor: "1.5.0",
      major: "2.0.0",
      prerelease: "1.4.3-beta.0",
    });
    expect(bumpVersion(version("2.0.0-rc.1"), "rc")).toEqual({
      patch: "2.0.0",
      minor: "2.0.0",
      major: "2.0.0",
      prerelease: "2.0.0-rc.2",
    });
  });

  it("compares versions", () => {
    /** Compares two versions given as text. */
    const compare = (a: string, b: string) =>
      compareVersions(version(a), version(b));
    expect(compare("1.9.0", "1.10.0")).toContain(
      "1.10.0 is newer than 1.9.0. It is a minor change, which",
    );
    expect(compare("2.0.0", "1.9.9")).toContain("major");
    expect(compare("1.0.0-rc.1", "1.0.0")).toContain(
      "1.0.0 is newer than 1.0.0-rc.1. It is the step",
    );
    expect(compare("1.0.0-rc.2", "1.0.0-rc.10")).toContain(
      "1.0.0-rc.10 is newer",
    );
    expect(compare("1.9.0", "2.0.0-beta.1")).toContain("a major change");
    expect(compare("0.2.0", "0.3.0")).toContain("may break");
    expect(compare("1.0.0+a", "1.0.0+b")).toContain("only a label");
  });
});

describe("ranges", () => {
  it.each([
    ["^1.2.3", "1.2.3 or newer, but below 2.0.0"],
    ["^0.2.3", "0.2.3 or newer, but below 0.3.0"],
    ["^0.0.3", "0.0.3 or newer, but below 0.0.4"],
    ["~1.2.3", "1.2.3 or newer, but below 1.3.0"],
    ["1.x", "1.0.0 or newer, but below 2.0.0"],
    ["1.2.3 - 2.3", "1.2.3 or newer, but below 2.4.0"],
    ["*", "any version"],
    ["1.2.3", "exactly 1.2.3"],
    [
      "^1.0.0 || >3.1.0",
      "1.0.0 or newer, but below 2.0.0; or newer than 3.1.0",
    ],
  ])("%s", (text, expected) => {
    expect(words(text)).toBe(expected);
  });

  it("explains a range it can't read", () => {
    expect(words("^a.b")).toContain("isn't a range");
  });

  it("tests versions, newest first, and explains pre-releases", () => {
    const range = readRange("^1.2.0");
    if (!range.ok) throw new Error(range.error);
    expect(
      checkVersions(
        '"1.2.0", 1.10.0 1.9.0\n2.0.0 1.3.0-beta.1 1.2 1.2.0',
        range.value.range,
      ).map(
        ({ text, fits, reason }) =>
          `${text} ${fits} ${reason?.slice(0, 11) ?? ""}`,
      ),
    ).toEqual([
      "2.0.0 false ",
      "1.10.0 true ",
      "1.9.0 true ",
      "1.3.0-beta.1 false Pre-release",
      "1.2.0 true ",
      "1.2 false Not a full ",
    ]);
  });
});
