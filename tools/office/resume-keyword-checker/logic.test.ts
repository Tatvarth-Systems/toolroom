import { describe, expect, it } from "vitest";

import {
  checkText,
  compareWithAd,
  conditionsIn,
  countTerm,
  EXAMPLE_AD,
  EXAMPLE_RESUME,
  readAd,
  wordsIn,
} from "./logic";
import { SKILLS } from "./skills";

const terms = compareWithAd(EXAMPLE_AD, EXAMPLE_RESUME);
/** Finds a term of the example. */
const termOf = (name: string) => terms.find((term) => term.name === name);

describe("wordsIn", () => {
  it("keeps signs that belong to names", () => {
    expect(wordsIn("C++, C#, .NET and Node.js.")).toEqual([
      "c++",
      "c#",
      "dotnet",
      "and",
      "node.js",
    ]);
  });
  it("brings forms of a word together", () => {
    expect(wordsIn("test testing tested tests")).toEqual(Array(4).fill("test"));
    expect(new Set(wordsIn("invoice invoices invoicing")).size).toBe(1);
    expect(new Set(wordsIn("plan planned planning")).size).toBe(1);
  });
  it("keeps other scripts whole", () => {
    expect(wordsIn("हिन्दी में")).toEqual(["हिन्दी", "में"]);
  });
});

describe("countTerm", () => {
  it("knows other names and counts each place once", () => {
    expect(
      countTerm(wordsIn("MS Excel, Microsoft Excel, Excel"), "Excel"),
    ).toBe(3);
    expect(countTerm(wordsIn("I excel at the job"), "Excel")).toBe(0);
    expect(countTerm(wordsIn("ReactJS"), "React")).toBe(1);
    expect(countTerm(wordsIn("JavaScript"), "Java")).toBe(0);
    expect(countTerm(wordsIn("purchase register"), "Procurement")).toBe(0);
  });
});

describe("readAd", () => {
  it("leaves out the company and marks wishes", () => {
    const lines = readAd(
      "About us\nWe run on SAP.\nRequirements:\nSQL\nPython is a plus.\nBenefits\nFree tea",
    );
    expect(lines).toEqual([
      { text: "SQL", need: "must" },
      { text: "Python is a plus.", need: "nice" },
    ]);
  });
});

describe("compareWithAd", () => {
  it("finds skills outside the list by the words before them", () => {
    const found = compareWithAd(
      "Strong knowledge of accessibility and web performance.\nWork on our design system. Document the design system.",
      "",
    ).map(({ name }) => name);
    expect(found).toEqual(
      expect.arrayContaining([
        "accessibility",
        "web performance",
        "design system",
      ]),
    );
  });
  it("looks for added terms in any script", () => {
    expect(compareWithAd("", "हिन्दी typing", ["हिन्दी"])).toMatchObject([
      { name: "हिन्दी", inAd: 0, inResume: 1 },
    ]);
  });
  it("copes with empty and very long text", () => {
    expect(compareWithAd("", "")).toEqual([]);
    const start = performance.now();
    compareWithAd(EXAMPLE_AD.repeat(60), EXAMPLE_RESUME.repeat(60));
    expect(performance.now() - start).toBeLessThan(2000);
  });
});

describe("conditionsIn", () => {
  it("lists lines about years and degrees", () => {
    expect(conditionsIn(EXAMPLE_AD)).toEqual([
      "B.Com. with 3 to 5 years of experience in accounts payable",
    ]);
  });
});

describe("checkText", () => {
  it("spots a scan and missing contacts", () => {
    expect(checkText(" ", true)[0].text).toContain("scan");
    expect(checkText("word ".repeat(40), true)).toHaveLength(3);
    expect(checkText(EXAMPLE_RESUME, false)).toMatchObject([{ level: "good" }]);
    expect(
      checkText(`${EXAMPLE_RESUME}\nS K I L L S`, false)[0].text,
    ).toContain("spaces between its letters");
  });
});

describe("examples on the page", () => {
  it("has the results of the table", () => {
    expect(termOf("Excel")?.inResume).toBe(1);
    expect(termOf("TDS")?.inResume).toBe(1);
    expect(termOf("Accounts payable")?.inResume).toBe(0);
    expect(termOf("Bank reconciliation")?.inResume).toBe(0);
    expect(
      countTerm(
        wordsIn("Bank reconciliation for four accounts every week"),
        "Bank reconciliation",
      ),
    ).toBe(1);
  });
  it("has about as many skills as the text says", () => {
    expect(Math.round(SKILLS.length / 10) * 10).toBe(240);
  });
});
