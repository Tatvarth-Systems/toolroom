import { describe, expect, it } from "vitest";

import { parseDateLoose } from "@/tools/data/_table/dates";

import { gapsIn } from "../_kit/letter";
import { content } from "./content";
import {
  checkLeaver,
  exampleLeaver,
  lengthOfService,
  restoreLeaver,
  writeLeaver,
  type Leaver,
} from "./logic";

const example = exampleLeaver(20_815);
/** Writes the letter for the example with some changes, as one text. */
const write = (patch: Partial<Leaver>) =>
  JSON.stringify(writeLeaver({ ...example, ...patch }).blocks);

describe("lengthOfService", () => {
  it("matches the table on the page", () => {
    for (const [from, to, words] of content.sections[1].table!.rows)
      expect(
        lengthOfService(parseDateLoose(from) ?? "", parseDateLoose(to) ?? ""),
      ).toBe(words);
  });
  it("handles short and impossible times", () => {
    expect(lengthOfService("2026-01-31", "2026-02-27")).toBe("1 month");
    expect(lengthOfService("2026-05-01", "2026-05-01")).toBe("1 day");
    expect(lengthOfService("2026-05-02", "2026-05-01")).toBe("");
    expect(lengthOfService("", "2026-05-01")).toBe("");
  });
});

describe("writeLeaver", () => {
  it("has no gaps in any kind", () => {
    for (const kind of ["experience", "relieving", "both"] as const)
      expect(gapsIn(writeLeaver({ ...example, kind }))).toEqual([]);
  });
  it("uses the right words for each pronoun", () => {
    expect(write({ pronoun: "she" })).toContain("She has handed over her work");
    expect(write({ pronoun: "they" })).toContain(
      "They have handed over their work",
    );
    expect(write({ pronoun: "they" })).toContain(
      "They joined as Warehouse Assistant and were Warehouse Manager",
    );
    expect(write({ kind: "relieving" })).toContain(
      "You have handed over your work",
    );
  });
  it("only says what was chosen", () => {
    expect(write({ conduct: "none" })).not.toContain("conduct");
    expect(write({ kind: "experience" })).not.toContain("resignation");
    expect(write({ isSettled: false })).not.toContain("settled in full");
  });
});

describe("checkLeaver", () => {
  it("compares the dates", () => {
    const leaver = { ...example, from: "2027-05-01", resigned: "2027-06-01" };
    expect(
      checkLeaver(leaver, writeLeaver(leaver)).filter(
        ({ level }) => level === "missing",
      ),
    ).toHaveLength(2);
  });
});

describe("restoreLeaver", () => {
  it("reads its own work", () => {
    expect(restoreLeaver(JSON.parse(JSON.stringify(example)))).toEqual(example);
    expect(restoreLeaver(null)).toBeUndefined();
  });
});
