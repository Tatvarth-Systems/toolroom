import { describe, expect, it } from "vitest";

import { checkGstin, gstinCheckDigit, normaliseGstin } from "./gstin";

describe("gstinCheckDigit", () => {
  it("matches a published sample number", () => {
    expect(gstinCheckDigit("27AAPFU0939F1Z")).toBe("V");
  });

  it("rejects anything but capitals and digits", () => {
    expect(gstinCheckDigit("27AAPFU0939F1")).toBeUndefined();
    expect(gstinCheckDigit("27aapfu0939f1z")).toBeUndefined();
  });
});

describe("checkGstin", () => {
  it("decodes a valid number", () => {
    expect(checkGstin("27AAPFU0939F1ZV")).toEqual({
      gstin: "27AAPFU0939F1ZV",
      valid: true,
      parts: {
        stateCode: "27",
        state: "Maharashtra",
        pan: "AAPFU0939F",
        holder: "Firm or LLP",
        entity: "1",
        kind: "Regular taxpayer",
        checkDigit: "V",
      },
    });
  });

  it("accepts small letters, spaces and hyphens", () => {
    expect(normaliseGstin(" 27-aapfu 0939f 1zv ")).toBe("27AAPFU0939F1ZV");
    expect(checkGstin("27 aapfu0939f 1zv").valid).toBe(true);
  });

  it("catches every single wrong character and every swapped pair", () => {
    const good = "27AAPFU0939F1ZV";
    for (let index = 0; index < 15; index += 1) {
      for (const character of "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
        if (character === good[index]) continue;
        const bad = good.slice(0, index) + character + good.slice(index + 1);
        expect(checkGstin(bad).valid).toBe(false);
      }
      if (index < 14 && good[index] !== good[index + 1]) {
        const swapped =
          good.slice(0, index) +
          good[index + 1] +
          good[index] +
          good.slice(index + 2);
        expect(checkGstin(swapped).valid).toBe(false);
      }
    }
  });

  it.each([
    ["27AAPFU0939F1Z", "15 characters and this has 14"],
    ["27AAPFU0939F1Z*", "only letters and numbers"],
    ["AAAAPFU0939F1ZV", "state code in digits"],
    ["99AAPFU0939F1ZV", "99 is not a state code"],
    ["28AAPFU0939F1ZV", "now uses 37"],
    ["27AAPF90939F1ZV", "must be a PAN"],
    ["27AAPFU0939F0ZV", "can't be 0"],
    ["27AAPFU0939F1AV", "14th character is Z"],
    ["27AAPFU0939F1ZA", "doesn't match the rest"],
    ["0717USA12345NF1", "UIN"],
  ])("explains what is wrong with %s", (gstin, message) => {
    expect(checkGstin(gstin)).toMatchObject({ valid: false });
    expect(checkGstin(gstin).problem).toContain(message);
  });

  it("suggests a fix for look-alike characters only when it passes every check", () => {
    expect(checkGstin("27AAPFUO939F1ZV").suggestion).toBe("27AAPFU0939F1ZV");
    expect(checkGstin("27AAPFU0939F12V").suggestion).toBe("27AAPFU0939F1ZV");
    expect(checkGstin("27AAPFUO938F1ZV").suggestion).toBeUndefined();
    expect(checkGstin("27AAPFU0939F1ZA").suggestion).toBeUndefined();
  });

  it("recognises tax deductor numbers built on a TAN", () => {
    const first14 = "27MUMA12345B1D";
    const result = checkGstin(first14 + gstinCheckDigit(first14));
    expect(result.valid).toBe(true);
    expect(result.parts?.kind).toContain("deductor");
    expect(result.parts?.holder).toBeUndefined();
  });
});
