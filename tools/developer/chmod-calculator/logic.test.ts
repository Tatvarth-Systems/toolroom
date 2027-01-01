import { describe, expect, it } from "vitest";

import {
  applyUmask,
  describeRights,
  findWarnings,
  PRESETS,
  readMode,
  toAssignment,
  toOctal,
  toSymbolic,
} from "./logic";

/** Reads a mode as digits, or the error. */
const read = (text: string, current = 0) => {
  const result = readMode(text, current);
  return result.ok ? toOctal(result.value) : result.error;
};

describe("modes", () => {
  it("survives every way of writing it", () => {
    for (let mode = 0; mode <= 0o7777; mode++) {
      expect(readMode(toOctal(mode), 0)).toEqual({ ok: true, value: mode });
      expect(readMode(toSymbolic(mode), 0)).toEqual({ ok: true, value: mode });
      expect(readMode(toAssignment(mode), 0o777)).toEqual({
        ok: true,
        value: mode,
      });
    }
  });

  it("writes special bits like ls", () => {
    expect(toSymbolic(0o4755)).toBe("rwsr-xr-x");
    expect(toSymbolic(0o1777)).toBe("rwxrwxrwt");
    expect(toSymbolic(0o2644)).toBe("rw-r-Sr--");
  });

  it("reads commands, ls output and changes", () => {
    expect(read("chmod -R 755 dir")).toBe("755");
    expect(read("-rw-r--r--@")).toBe("644");
    expect(read("drwxr-xr-x")).toBe("755");
    expect(read("+x", 0o644)).toBe("755");
    expect(read("go-w", 0o666)).toBe("644");
    expect(read("u+rwX,go=", 0o644)).toBe("600");
    expect(read("g+s", 0o755)).toBe("2755");
    expect(read("u=rw+x", 0)).toBe("700");
    expect(read("chmod -x file", 0o755)).toBe("644");
    expect(read("chmod -R -w dir", 0o755)).toBe("555");
    expect(readMode("a+X", 0o644, false)).toEqual({ ok: true, value: 0o644 });
    expect(readMode("a+X", 0o644, true)).toEqual({ ok: true, value: 0o755 });
  });

  it("explains what it can't read", () => {
    expect(read("888")).toMatch(/0 to 7/);
    expect(read("hello")).toMatch(/755/);
  });
});

describe("meaning", () => {
  it("describes files and folders", () => {
    expect(describeRights(0o755, 6, false)).toBe("Can read, change and run");
    expect(describeRights(0o644, 0, false)).toBe("Can read");
    expect(describeRights(0o755, 0, true)).toBe("Can list and open files");
    expect(describeRights(0o700, 0, true)).toBe("No access");
  });

  it("warns about open modes only", () => {
    expect(findWarnings(0o777, false)).toHaveLength(1);
    expect(findWarnings(0o1777, true)).toHaveLength(0);
    expect(findWarnings(0o644, true)).toHaveLength(1);
    for (const { mode } of PRESETS)
      expect(findWarnings(mode, Boolean(mode & 0o111))).toEqual([]);
  });

  it("applies a umask", () => {
    expect(applyUmask("022")).toEqual({ file: 0o644, folder: 0o755 });
    expect(applyUmask("0077")).toEqual({ file: 0o600, folder: 0o700 });
    expect(applyUmask("9")).toBeUndefined();
  });
});
