import { describe, expect, it } from "vitest";

import { checkIban, ibanLength } from "../_kit/iban";
import { IBAN_FORMATS } from "../_kit/iban-formats";
import { checkIbanList } from "./logic";

/** Example IBANs that banks and the registry publish. */
const PUBLISHED = [
  "DE89 3704 0044 0532 0130 00",
  "GB29 NWBK 6016 1331 9268 19",
  "FR14 2004 1010 0505 0001 3M02 606",
  "NL91 ABNA 0417 1643 00",
  "ES91 2100 0418 4502 0005 1332",
  "IT60 X054 2811 1010 0000 0123 456",
  "BE68 5390 0754 7034",
  "CH93 0076 2011 6238 5295 7",
  "AT61 1904 3002 3457 3201",
  "IE29 AIBK 9311 5212 3456 78",
  "PL61 1090 1014 0000 0712 1981 2874",
  "SE45 5000 0000 0583 9825 7466",
  "NO93 8601 1117 947",
  "MT84 MALT 0110 0001 2345 MTLC AST0 01S",
  "AE07 0331 2345 6789 0123 456",
  "SA03 8000 0000 6080 1016 7519",
  "BR18 0036 0305 0000 1000 9795 493C 1",
  "XK05 1212 0123 4567 8906",
];

describe("checkIban", () => {
  it("accepts published examples and writes them in fours", () => {
    for (const iban of PUBLISHED)
      expect(
        checkIban(iban.replaceAll(" ", "").toLowerCase()),
        iban,
      ).toMatchObject({ iban, valid: true });
  });

  it("refuses any single wrong digit and any swap of two neighbours", () => {
    const iban = "DE89370400440532013000";
    for (let at = 2; at < iban.length; at += 1) {
      const wrong = `${iban.slice(0, at)}${(+iban[at] + 1) % 10}${iban.slice(at + 1)}`;
      expect(checkIban(wrong).valid, wrong).toBe(false);
      const swapped = `${iban.slice(0, at)}${iban[at + 1] ?? ""}${iban[at]}${iban.slice(at + 2)}`;
      if (swapped !== iban) expect(checkIban(swapped).valid).toBe(false);
    }
  });

  it("splits out the bank code", () => {
    expect(checkIban(PUBLISHED[0]).parts?.bankCode).toBe("37040044");
    expect(checkIban(PUBLISHED[1]).parts?.bankCode).toBe("NWBK");
    // Italy has a check letter in front of the bank code.
    expect(checkIban(PUBLISHED[5]).parts?.bankCode).toBe("05428");
  });

  it("says how many characters are missing or too many", () => {
    expect(checkIban("DE8937040044053201300").problem).toContain(
      "has 22, so 1 is missing",
    );
    expect(checkIban("DE893704004405320130001").problem).toContain(
      "1 is too many",
    );
  });

  it("points at a letter typed for a digit", () => {
    expect(checkIban("DE89 37O4 0044 0532 0130 00").problem).toContain(
      "O instead of 0",
    );
  });

  it("explains countries without IBANs and other text", () => {
    expect(checkIban("US12345678901234").problem).toContain("SWIFT");
    expect(checkIban("12345678").problem).toContain("two letters");
    expect(checkIban("ZZ12 3456").problem).toContain("code ZZ");
    expect(checkIban("DE89 3704 €").problem).not.toBeUndefined();
  });

  it("has a possible length for every country", () => {
    for (const country of Object.keys(IBAN_FORMATS)) {
      expect(ibanLength(country)).toBeGreaterThanOrEqual(15);
      expect(ibanLength(country)).toBeLessThanOrEqual(34);
    }
    expect(ibanLength("NO")).toBe(15);
  });
});

describe("checkIbanList", () => {
  it("marks repeats however they are spaced", () => {
    const { rows } = checkIbanList(
      "DE89370400440532013000\nDE89 3704 0044 0532 0130 00\nFR14",
    );
    expect(rows.map((row) => [row.valid, row.repeated])).toEqual([
      [true, false],
      [true, true],
      [false, false],
    ]);
  });
});
