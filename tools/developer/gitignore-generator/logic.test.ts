import { describe, expect, it } from "vitest";

import { TEMPLATES } from "./data";
import { buildGitignore, checkPath, readRules } from "./logic";

/** Paths out of a list that some rules ignore. */
const ignored = (rules: string, paths: string) =>
  paths
    .split(" ")
    .filter((path) => checkPath(readRules(rules), path).ignored)
    .join(" ");

describe("buildGitignore", () => {
  it("joins templates without repeating rules", () => {
    const text = buildGitignore(["Node.js", "Next.js"], "/private/");
    expect(text.match(/node_modules/g)).toHaveLength(1);
    expect(text).toMatch(
      /^# Node\.js\n[\s\S]*# Next\.js\n[\s\S]*# Own rules\n\/private\/\n$/,
    );
    expect(buildGitignore([], "a")).toBe("a\n");
    expect(buildGitignore([], "")).toBe("");
  });

  it("has templates that can all be read", () => {
    for (const { rules, name } of TEMPLATES)
      expect(readRules(rules), name).toHaveLength(rules.split("\n").length);
  });
});

// The matcher was also compared with git check-ignore on thousands of random rules and paths.
describe("checkPath", () => {
  it("follows Git's rules about slashes", () => {
    expect(ignored("foo", "foo a/foo foo/x a/foo/x foobar")).toBe(
      "foo a/foo foo/x a/foo/x",
    );
    expect(ignored("/foo", "foo a/foo")).toBe("foo");
    expect(ignored("a/b", "a/b x/a/b")).toBe("a/b");
    expect(ignored("foo/", "foo foo/ foo/x a/foo/x")).toBe(
      "foo/ foo/x a/foo/x",
    );
  });

  it("reads stars, question marks and sets", () => {
    expect(ignored("*.log", "a.log x/a.log a.logs")).toBe("a.log x/a.log");
    expect(ignored("a/*.c", "a/x.c a/b/x.c")).toBe("a/x.c");
    expect(ignored("a/**/z", "a/z a/b/z a/b/c/z b/a/z")).toBe(
      "a/z a/b/z a/b/c/z",
    );
    expect(ignored("**/tmp", "tmp a/tmp")).toBe("tmp a/tmp");
    expect(ignored("a/**", "a/ a/x a/b/x")).toBe("a/x a/b/x");
    expect(ignored("x[!0-9]?.[ch]", "xab.c x1b.c xab.d")).toBe("xab.c");
  });

  it("lets a later rule bring a file back, but not out of an ignored folder", () => {
    expect(ignored("*.env\n!keep.env", "a.env keep.env")).toBe("a.env");
    expect(ignored("dir/\n!dir/keep", "dir/keep")).toBe("dir/keep");
    expect(ignored("dir/*\n!dir/keep", "dir/keep dir/x")).toBe("dir/x");
  });

  it("names the rule and the folder", () => {
    expect(
      checkPath(readRules("# x\nnode_modules/"), "./node_modules/a/b.js"),
    ).toEqual({
      path: "node_modules/a/b.js",
      ignored: true,
      rule: { text: "node_modules/", line: 2 },
      folder: "node_modules/",
    });
  });

  it("reads escapes and spaces at the end", () => {
    expect(ignored("\\#a\n\\!b\nc   ", "#a !b c")).toBe("#a !b c");
  });
});
