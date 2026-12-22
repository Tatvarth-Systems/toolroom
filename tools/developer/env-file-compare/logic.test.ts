import { describe, expect, it } from "vitest";

import { compareEnv, readEnv, writeExample, writeMissing } from "./logic";

/** Values of a file by name. */
const values = (text: string) =>
  Object.fromEntries(
    readEnv(text).entries.map(({ name, value }) => [name, value]),
  );

const FILE = `# Database
export DB_URL="postgres://u:p@h/db" # main
DB_PORT=5432
DEBUG=true

# OLD_TOKEN=abc123
API_KEY='a#b c'
CERT="-----BEGIN
line\\ntwo
-----END"
EMPTY=
`;

describe("readEnv", () => {
  it("reads quotes, comments, exports and several lines", () => {
    expect(values(FILE)).toEqual({
      DB_URL: "postgres://u:p@h/db",
      DB_PORT: "5432",
      DEBUG: "true",
      API_KEY: "a#b c",
      CERT: "-----BEGIN\nline\ntwo\n-----END",
      EMPTY: "",
    });
    expect(readEnv(FILE).notes).toEqual([]);
  });

  it("counts lines after a long value", () => {
    expect(readEnv(`${FILE}LAST=1`).entries.at(-1)).toEqual({
      name: "LAST",
      value: "1",
      line: 12,
    });
  });

  it("copes with Windows line ends, a stray quote and no value", () => {
    expect(values('A=1\r\nB="open\r\nC=3 # note\r\nD= # note')).toEqual({
      A: "1",
      B: '"open',
      C: "3",
      D: "",
    });
  });

  it("points out trouble", () => {
    const { notes } = readEnv("A=1\nA=2\nnonsense\nB = 3\nC=x#y");
    expect(notes).toHaveLength(4);
    expect(notes[1]).toContain("line 3");
    expect(values("A=1\nA=2")).toEqual({ A: "2" });
  });
});

describe("compareEnv", () => {
  it("sorts differences first", () => {
    const rows = compareEnv(readEnv("A=1\nB=2\nC=3"), readEnv("B=2\nC=4\nD=5"));
    expect(rows.map(({ name, status }) => `${name} ${status}`)).toEqual([
      "A only-first",
      "D only-second",
      "C different",
      "B same",
    ]);
    expect(writeMissing(rows, "only-first")).toBe("A=");
  });
});

describe("writeExample", () => {
  it("removes every value, also from settings that are switched off", () => {
    const example = writeExample(FILE, false);
    expect(example).toBe(
      "# Database\nexport DB_URL=\nDB_PORT=\nDEBUG=\n\n# OLD_TOKEN=\nAPI_KEY=\nCERT=\nEMPTY=",
    );
  });

  it("can keep harmless values", () => {
    const example = writeExample(`${FILE}PIN=1234\nLOG_LEVEL=info`, true);
    expect(example).toContain("DB_PORT=5432\nDEBUG=true");
    expect(example).toContain("PIN=\nLOG_LEVEL=info");
    expect(example).not.toMatch(/abc123|postgres|a#b/);
  });
});
