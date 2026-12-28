import { describe, expect, it } from "vitest";

import { gapsIn } from "../_kit/letter";
import { content } from "./content";
import {
  checkOffer,
  exampleOffer,
  restoreOffer,
  splitPay,
  writeOffer,
  type Offer,
} from "./logic";

const example = exampleOffer(20_815);
/** Writes the letter for the example with some changes, as one text. */
const write = (patch: Partial<Offer>) =>
  JSON.stringify(writeOffer({ ...example, ...patch }).blocks);

describe("splitPay", () => {
  it("adds up to the CTC, as in the table on the page", () => {
    const pay = splitPay(example);
    if (typeof pay === "string") throw new Error(pay);
    expect(pay.rows.map(({ monthly }) => monthly)).toEqual([
      25_000, 10_000, 10_798, 3000, 1202,
    ]);
    expect(
      content.sections[2].table!.rows.map(([, amount]) =>
        Number(amount.replace(/\D/g, "")),
      ),
    ).toEqual([25_000, 10_000, 10_798, 3000, 1202]);
    expect(pay.monthly).toBe(50_000);
  });
  it.each(["777777", "1234567.5", "300001"])(
    "has a yearly column that adds up for %s",
    (ctc) => {
      const pay = splitPay({ ...example, ctc, variable: "33333" });
      if (typeof pay === "string") throw new Error(pay);
      expect(pay.rows.reduce((sum, row) => sum + row.yearly, 0)).toBeCloseTo(
        Number(ctc),
        6,
      );
    },
  );
  it("says why a split isn't possible", () => {
    expect(splitPay({ ...example, ctc: "" })).toMatch(/CTC/);
    expect(splitPay({ ...example, variable: "600000" })).toMatch(/variable/);
    expect(splitPay({ ...example, basicPercent: "90" })).toMatch(/more than/);
    expect(splitPay({ ...example, basicPercent: "0" })).toMatch(/basic/);
  });
});

describe("writeOffer", () => {
  it("has no gaps in the example", () => {
    expect(gapsIn(writeOffer(example))).toEqual([]);
    expect(
      checkOffer(example, writeOffer(example)).filter(
        ({ level }) => level === "missing",
      ),
    ).toEqual([]);
  });
  it("marks what is missing", () => {
    expect(gapsIn(writeOffer({ ...example, name: " ", start: "" }))).toEqual([
      "Name",
      "First day",
    ]);
  });
  it("writes about an internship without a salary table", () => {
    const letter = write({ term: "intern" });
    expect(letter).toContain("Offer of internship");
    expect(letter).toContain("₹20,000 a month");
    expect(letter).not.toContain("CTC");
    expect(letter).not.toContain("Probation");
  });
  it("lists the particulars in an appointment letter only", () => {
    const letter = write({ kind: "appointment", hasMaternity: true });
    expect(letter).toContain("Labour Identification Number");
    expect(letter).toContain("Chapter VI");
    expect(write({})).not.toContain("Aadhaar");
  });
  it("counts one month and one day properly", () => {
    expect(write({ probation: "1" })).toContain(
      "The first month is a probation period",
    );
    expect(write({ notice: "1" })).toContain("1 day of written notice");
    expect(write({ notice: "30" })).toContain("30 days' written notice");
    expect(write({ probation: "", notice: "" })).not.toMatch(
      /Probation|Notice/,
    );
  });
});

describe("checkOffer", () => {
  /** Lists the texts of the checks. */
  const check = (patch: Partial<Offer>) => {
    const offer = { ...example, ...patch };
    return checkOffer(offer, writeOffer(offer))
      .map(({ text }) => text)
      .join(" ");
  };
  it("compares dates and the share of basic pay", () => {
    expect(check({ acceptBy: "2020-01-01" })).toContain("before the date");
    expect(check({ term: "fixed", end: "2020-01-01" })).toContain("last day");
    expect(check({ basicPercent: "40" })).toContain("below 50%");
    expect(check({ kind: "appointment", start: "2020-01-01" })).toContain(
      "after the first day",
    );
  });
});

describe("restoreOffer", () => {
  it("reads its own work and refuses the rest", () => {
    expect(restoreOffer(JSON.parse(JSON.stringify(example)))).toEqual(example);
    expect(restoreOffer({})).toBeUndefined();
    const odd = restoreOffer({
      ...example,
      kind: "x",
      sender: { logo: "https://example.com/x.png" },
    });
    expect(odd?.kind).toBe("offer");
    expect(odd?.sender.logo).toBe("");
  });
});
