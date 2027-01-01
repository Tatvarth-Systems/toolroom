import { describe, expect, it } from "vitest";

import {
  DEFAULT_REPLACE_OPTIONS,
  findAndReplace,
  type ReplaceOptions,
  type ReplaceRule,
} from "./logic";
import { buildPattern, expandReplacement, matchCapitals } from "./replace";

/** Runs the rules with the defaults plus the given option changes. */
const run = (
  text: string,
  rules: ReplaceRule[],
  change: Partial<ReplaceOptions> = {},
) =>
  findAndReplace({
    text,
    rules,
    options: { ...DEFAULT_REPLACE_OPTIONS, ...change },
  });

describe("findAndReplace", () => {
  it("treats Windows line breaks in patterns as one", () => {
    /** Runs one pattern over a Windows text. */
    const run = (find: string, replace: string) =>
      findAndReplace({
        text: "a\r\nb",
        rules: [{ find, replace }],
        options: { ...DEFAULT_REPLACE_OPTIONS, regex: true },
      }).text;
    expect(run("\\n", ", ")).toBe("a, b");
    expect(run("\\r\\n", ", ")).toBe("a, b");
    expect(run("^", "- ")).toBe("- a\r\n- b");
    expect(run("$", ";")).toBe("a;\r\nb;");
  });

  it("replaces every match and counts them", () => {
    expect(
      run("cat and Cat and CAT", [{ find: "cat", replace: "dog" }]),
    ).toEqual({
      text: "dog and Dog and DOG",
      rules: [{ count: 3 }],
      total: 3,
    });
  });

  it("keeps the replacement as typed when Keep capitals is off or Match case is on", () => {
    expect(
      run("Cat cat", [{ find: "cat", replace: "dog" }], { keepCapitals: false })
        .text,
    ).toBe("dog dog");
    expect(
      run("Cat cat", [{ find: "cat", replace: "dog" }], { matchCase: true })
        .text,
    ).toBe("Cat dog");
  });

  it("treats special characters literally in plain mode", () => {
    expect(
      run("Price: $5.00 (approx.)", [
        { find: "$5.00 (approx.)", replace: "₹420" },
      ]).text,
    ).toBe("Price: ₹420");
    expect(run("a.b", [{ find: "a", replace: "$&$1" }]).text).toBe("$&$1.b");
  });

  it("matches whole words only, including in Indian scripts", () => {
    expect(
      run("cat category cat_x cat.", [{ find: "cat", replace: "dog" }], {
        wholeWord: true,
      }).text,
    ).toBe("dog category cat_x dog.");
    expect(
      run("राम रामायण", [{ find: "राम", replace: "श्याम" }], { wholeWord: true })
        .text,
    ).toBe("श्याम रामायण");
  });

  it("finds and writes line breaks and tabs with \\n and \\t", () => {
    expect(run("a\r\nb\nc", [{ find: "\\n", replace: ", " }]).text).toBe(
      "a, b, c",
    );
    expect(run("a,b", [{ find: ",", replace: "\\n" }]).text).toBe("a\nb");
    expect(run("a,b", [{ find: ",", replace: "\\t" }]).text).toBe("a\tb");
  });

  it("applies rules in order, each to the last result", () => {
    expect(
      run("red green", [
        { find: "red", replace: "green" },
        { find: "green", replace: "blue" },
      ]),
    ).toMatchObject({
      text: "blue blue",
      rules: [{ count: 1 }, { count: 2 }],
      total: 3,
    });
  });

  it("skips empty rules and reports invalid patterns without stopping the others", () => {
    const report = run(
      "2024-01-05",
      [
        { find: "", replace: "x" },
        { find: "(", replace: "x" },
        { find: "(\\d{4})-(\\d{2})-(\\d{2})", replace: "$3/$2/$1" },
      ],
      { regex: true },
    );
    expect(report.text).toBe("05/01/2024");
    expect(report.rules[0]).toEqual({ count: 0 });
    expect(report.rules[1].error).toMatch(/^Not a valid pattern/);
    expect(report.rules[2]).toEqual({ count: 1 });
  });

  it("supports named groups, anchors per line and empty matches in regex mode", () => {
    expect(
      run(
        "Ravi Kumar",
        [
          {
            find: "(?<first>\\w+) (?<last>\\w+)",
            replace: "$<last>, $<first>",
          },
        ],
        {
          regex: true,
        },
      ).text,
    ).toBe("Kumar, Ravi");
    expect(
      run("one\ntwo", [{ find: "^", replace: "- " }], { regex: true }),
    ).toMatchObject({
      text: "- one\n- two",
      total: 2,
    });
  });
});

describe("expandReplacement", () => {
  it("follows String.replace rules for $ tokens", () => {
    const captures = ["a", "b"];
    expect(
      expandReplacement(
        "$2$1 $$ $& $12 $9 $<x>",
        "ab",
        captures,
        undefined,
        "<",
        ">",
      ),
    ).toBe("ba $ ab a2 $9 $<x>");
    expect(expandReplacement("[$`|$']", "b", [], undefined, "a", "c")).toBe(
      "[a|c]",
    );
  });
});

describe("matchCapitals", () => {
  it("copies all capitals, a first capital or nothing", () => {
    expect(matchCapitals("new delhi", "MUMBAI")).toBe("NEW DELHI");
    expect(matchCapitals("new delhi", "Mumbai")).toBe("New delhi");
    expect(matchCapitals("new delhi", "mumbai")).toBe("new delhi");
    expect(matchCapitals("x", "A")).toBe("X");
    expect(matchCapitals("globex supplies", "Acme Traders")).toBe(
      "Globex Supplies",
    );
    expect(matchCapitals("globex supplies", "Acme traders")).toBe(
      "Globex supplies",
    );
  });
});

describe("buildPattern", () => {
  it("explains invalid patterns", () => {
    expect(
      buildPattern("[a-", { ...DEFAULT_REPLACE_OPTIONS, regex: true }),
    ).toMatchObject({
      ok: false,
    });
  });
});
