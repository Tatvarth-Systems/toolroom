import { describe, expect, it } from "vitest";

import { EU_COUNTRIES } from "../_kit/eu";
import { checkVatList, checkVatNumber, VAT_FORMATS } from "./logic";

describe("checkVatNumber", () => {
  it("knows every EU country and accepts its example", () => {
    expect(Object.keys(VAT_FORMATS).sort()).toEqual(
      [
        ...EU_COUNTRIES.map(({ code }) => (code === "GR" ? "EL" : code)),
        "XI",
      ].sort(),
    );
    for (const { example } of Object.values(VAT_FORMATS))
      expect(checkVatNumber(example), example).toMatchObject({
        number: example,
        valid: true,
        checked: true,
      });
  });

  it("refuses every example with one digit changed", () => {
    for (const { example } of Object.values(VAT_FORMATS)) {
      const at = example.search(/\d/) + 3;
      const wrong = `${example.slice(0, at)}${(+example[at] + 1) % 10}${example.slice(at + 1)}`;
      expect(checkVatNumber(wrong).valid, wrong).toBe(false);
    }
  });

  it("reads numbers with spaces, dots and a label", () => {
    expect(checkVatNumber("VAT No: DE 136 695 976").number).toBe("DE136695976");
    expect(checkVatNumber("USt-IdNr. de136695976").valid).toBe(true);
    expect(checkVatNumber("be 0428.759.497").valid).toBe(true);
  });

  it("uses the chosen country when there is no prefix", () => {
    expect(checkVatNumber("136695976", "DE").number).toBe("DE136695976");
    expect(checkVatNumber("B58378431", "ES").number).toBe("ESB58378431");
    expect(checkVatNumber("136695976").problem).toContain("two letters");
  });

  it("accepts the different kinds of Spanish, Irish and Dutch numbers", () => {
    for (const number of [
      "ES54362315K",
      "ESX2482300W",
      "ESJ99216582",
      "IE8D79739I",
      "IE3628739L",
      "NL002455799B11",
    ])
      expect(checkVatNumber(number).valid, number).toBe(true);
  });

  it("says when a number has no public check digits", () => {
    expect(checkVatNumber("CZ7103192745")).toMatchObject({
      valid: true,
      checked: false,
    });
  });

  it("offers a fix for slips it can be sure of", () => {
    expect(checkVatNumber("BE428759497").suggestion).toBe("BE0428759497");
    expect(checkVatNumber("GR094259216").suggestion).toBe("EL094259216");
    expect(checkVatNumber("SE1234567897").suggestion).toBe("SE123456789701");
    expect(checkVatNumber("DE136695977").suggestion).toBeUndefined();
  });

  it("explains UK, Northern Irish and other prefixes", () => {
    expect(checkVatNumber("GB110305878").problem).toContain("2021");
    expect(checkVatNumber("XI110305878").country).toBe("Northern Ireland");
    expect(checkVatNumber("US123456789").problem).toContain("EU country");
  });
});

describe("checkVatList", () => {
  it("marks repeats and ignores blank lines", () => {
    const { rows } = checkVatList("DE136695976\n\nDE 136695976, IT00743110157");
    expect(rows.map((row) => row.repeated)).toEqual([false, true, false]);
  });
});
