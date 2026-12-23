import { describe, expect, it } from "vitest";

import {
  checkNames,
  countKinds,
  fixName,
  nameProblems,
  readPaths,
  type CheckOptions,
} from "./logic";

const both: CheckOptions = {
  windows: true,
  onedrive: true,
  windowsPlace: "",
  onedrivePlace: "",
  replacement: "_",
};
const file = { folder: false, top: false };

/** Checks paths and returns old and new ones that differ. */
const fixes = (paths: string[], options: Partial<CheckOptions> = {}) =>
  Object.fromEntries(
    [
      ...checkNames(
        paths.map((path) => ({ path })),
        { ...both, ...options },
      ).renamed,
    ].filter(([from, to]) => from !== to),
  );

describe("nameProblems and fixName", () => {
  it.each([
    ["Report 1/2: final?.docx", "characters", "Report 1_2_ final_.docx"],
    ["con", "reserved", "_con"],
    ["NUL.tar.gz", "reserved", "_NUL.tar.gz"],
    ["COM¹.txt", "reserved", "_COM¹.txt"],
    ["desktop.ini", "reserved", "_desktop.ini"],
    [".lock", "reserved", "_.lock"],
    ["~$Budget.xlsx", "reserved", "Budget.xlsx"],
    ["a_vti_b.txt", "reserved", "avtib.txt"],
    [" plan.txt", "edges", "plan.txt"],
    ["plan ", "edges", "plan"],
    ["Notes...", "edges", "Notes"],
    ["???", "characters", "___"],
  ])("finds and solves %s", (name, kind, fixed) => {
    expect(nameProblems(name, both, file).map((one) => one.kind)).toContain(
      kind,
    );
    expect(fixName(name, both, file)).toBe(fixed);
    expect(nameProblems(fixed, both, file)).toEqual([]);
  });

  it.each([
    "Invoice (2).pdf",
    ".gitignore",
    "console.log",
    "छुट्टी.jpg",
    "COM10",
    "a.b.c",
    "forms",
  ])("accepts %s", (name) =>
    expect(nameProblems(name, both, file)).toEqual([]),
  );

  it("knows that forms is only a problem at the top of a library", () => {
    const top = { folder: true, top: true };
    expect(nameProblems("Forms", both, top)).toHaveLength(1);
    expect(
      nameProblems("Forms", { ...both, onedrivePlace: "HR" }, top),
    ).toEqual([]);
  });

  it("keeps the systems apart", () => {
    const windows = { ...both, onedrive: false };
    const cloud = { ...both, windows: false };
    expect(nameProblems("COM0", windows, file)).toEqual([]);
    expect(nameProblems("COM0", cloud, file)).toHaveLength(1);
    expect(nameProblems("a.", cloud, file)).toEqual([]);
    expect(nameProblems("50% #1", windows, file)).toEqual([]);
    expect(nameProblems("50% #1", cloud, file)[0].kind).toBe("warning");
  });

  it("never leaves an empty name", () => {
    expect(fixName("?", { ...both, replacement: "" }, file)).toBe("unnamed");
    expect(fixName("~$", both, file)).toBe("unnamed");
  });

  it("shortens long names without breaking emoji", () => {
    const fixed = fixName(`${"😀".repeat(140)}.txt`, both, file);
    expect(fixed.length).toBeLessThanOrEqual(255);
    expect(fixed.endsWith("😀.txt")).toBe(true);
  });
});

describe("checkNames", () => {
  it("renames a folder once and moves its files along", () => {
    const paths = ["Q1: plan/a.txt", "Q1: plan/b?.txt", "ok/c.txt"];
    expect(fixes(paths)).toEqual({
      "Q1: plan/a.txt": "Q1_ plan/a.txt",
      "Q1: plan/b?.txt": "Q1_ plan/b_.txt",
    });
    const { found, files, folders } = checkNames(
      paths.map((path) => ({ path })),
      both,
    );
    expect([files, folders]).toEqual([3, 2]);
    expect(found.map(({ path }) => path)).toEqual([
      "Q1: plan",
      "Q1: plan/b?.txt",
    ]);
    expect(countKinds(found)).toEqual([{ kind: "characters", count: 2 }]);
  });

  it("keeps folders apart that would get the same name", () => {
    expect(fixes(["a?/x.txt", "a*/x.txt", "a_/x.txt"])).toEqual({
      "a?/x.txt": "a_ (2)/x.txt",
      "a*/x.txt": "a_ (3)/x.txt",
    });
  });

  it("finds names that differ only in capitals", () => {
    const { found } = checkNames(
      [{ path: "d/Plan.txt" }, { path: "d/plan.txt" }],
      both,
    );
    expect(found).toHaveLength(1);
    expect(found[0].problems[0].kind).toBe("clash");
    expect(found[0].fixed).toBe("d/plan (2).txt");
  });

  it("counts the whole path, with the place it goes to", () => {
    const path = `${"f".repeat(100)}/${"n".repeat(140)}.txt`;
    expect(fixes([path])).toEqual({});
    const place = "C:\\Users\\Asha\\Documents";
    const [fixed] = Object.values(fixes([path], { windowsPlace: place }));
    expect(place.length + 1 + fixed.length).toBe(259);
    expect(fixed.endsWith("n.txt")).toBe(true);
    // OneDrive alone allows more.
    expect(fixes([path], { windows: false, windowsPlace: place })).toEqual({});
  });

  it("says when a short name isn't enough", () => {
    const report = checkNames([{ path: `${"f/".repeat(140)}name.txt` }], both);
    expect(report.unsolved).toBe(1);
    expect(report.found.at(-1)?.problems[0].kind).toBe("long-path");
  });
});

describe("readPaths", () => {
  it("reads both kinds of slashes, quotes and folders", () => {
    expect(
      readPaths('"C:\\Users\\Asha\\a.txt"\n\n/home/x/\nnotes \nnotes '),
    ).toEqual([
      { path: "C:/Users/Asha/a.txt", folder: false },
      { path: "home/x", folder: true },
      { path: "notes ", folder: false },
    ]);
  });

  it("doesn't take the drive for a name", () => {
    expect(checkNames(readPaths("C:\\Users\\a.txt"), both).found).toEqual([]);
  });
});
