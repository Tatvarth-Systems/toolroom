import { describe, expect, it } from "vitest";

import { KINDS, redact, restore, type Kind } from "./logic";

const ALL = new Set<Kind>(KINDS.map(({ id }) => id));
/** Hides everything in a text with labels. */
const hide = (text: string, words: string[] = []) =>
  redact(text, ALL, words, "labels").text;

describe("redact", () => {
  it.each([
    ["Call 98765 43210 or +91-9876543210.", "Call [PHONE_1] or [PHONE_1]."],
    [
      "Office: 022-24567890, US +1 415 555 0132",
      "Office: [PHONE_1], US [PHONE_2]",
    ],
    ["Write to Asha.Rao@shop.example.", "Write to [EMAIL_1]."],
    ["Pay asha.rao@okaxis.", "Pay [UPI_1]."],
    ["Aadhaar 2345 6789 0123 here", "Aadhaar [AADHAAR_1] here"],
    ["Aadhaar no: 234567890123", "Aadhaar no: [AADHAAR_1]"],
    ["VID: 9123 4567 8901 2345", "VID: [AADHAAR_1]"],
    ["PAN ABCPE1234F, GSTIN 27ABCPE1234F1Z5", "PAN [PAN_1], GSTIN [PAN_2]"],
    ["Card 4111 1111 1111 1111 exp", "Card [CARD_1] exp"],
    [
      "A/c no. 123456789012, IFSC HDFC0001234",
      "A/c no. [BANK_1], IFSC [BANK_2]",
    ],
    [
      "DOB: 14/03/1990, born on 2 May 1988",
      "DOB: [BIRTH_1], born on [BIRTH_2]",
    ],
    ["Your OTP is 482913.", "Your OTP is [CODE_1]."],
    ["OTP for your login: 482913", "OTP for your login: [CODE_1]"],
    ["482913 is your one-time password", "[CODE_1] is your one-time password"],
    ["Password: Summer@2026", "Password: [CODE_1]"],
    ["My car MH 12 AB 1234", "My car [ID_1]"],
    ["Passport No. Z1234567", "Passport No. [ID_1]"],
  ])("hides %s", (text, expected) => {
    expect(hide(text)).toBe(expected);
  });

  it.each([
    "The password is wrong, please reset it.",
    "Meet on 14/03/2026 at 10:30, room 1204.",
    "Order 1234567 costs ₹12,34,567.00",
    "Dear Sir, the rent is 25000 a month.",
    "Dear Customer Support Team, version 10.2.3 fails",
    "Follow @toolroom for news",
    "Open 24 hours, 7 days, PIN code area",
  ])("leaves %s", (text) => {
    expect(hide(text)).toBe(text);
  });

  it("finds names by their clues and wherever they come again", () => {
    expect(
      hide(
        "Dear Mr. Ravi Kumar,\nAsha said Ravi will pay. I told Mr Kumar's bank.\n\nRegards,\nAsha Rao",
      ),
    ).toBe(
      "Dear Mr. [NAME_1],\n[NAME_2] said [NAME_1] will pay. I told Mr [NAME_1]'s bank.\n\nRegards,\n[NAME_2]",
    );
    expect(hide("Name: R. K. Narayan\nS/O Shri Mohan Das")).toBe(
      "Name: [NAME_1]\nS/O Shri [NAME_2]",
    );
  });

  it("doesn't mix up two people with the same family name", () => {
    expect(hide("Mr Ravi Rao and Mrs Asha Rao. The Rao family.")).toBe(
      "Mr [NAME_1] and Mrs [NAME_2]. The [NAME_3] family.",
    );
  });

  it("hides own words, but not inside other words", () => {
    expect(hide("Raj lives in Rajkot with raj's dog", ["Raj"])).toBe(
      "[PRIVATE_1] lives in Rajkot with [PRIVATE_1]'s dog",
    );
  });

  it("keeps switched-off kinds and hides the length in blocks", () => {
    expect(
      redact("a@b.example, 9876543210", new Set(["PHONE"]), [], "blocks").text,
    ).toBe("a@b.example, █████");
  });

  it("stays fast on long text", () => {
    const start = performance.now();
    hide("Dear Asha Rao call 98765 43210 now 1 2 3 4 5 6 7 8 9 ".repeat(4000));
    hide("9".repeat(50_000) + "a".repeat(50_000) + " A".repeat(20_000));
    expect(performance.now() - start).toBeLessThan(4000);
  });
});

it("puts the details back, also when the underscore is escaped", () => {
  const { text, originals } = redact(
    "Dear Asha Rao, call 98765 43210.",
    ALL,
    [],
    "labels",
  );
  expect(text).toBe("Dear [NAME_1], call [PHONE_1].");
  expect(
    restore("Hello [NAME_1], is [PHONE\\_1] right? [CARD_9]", originals),
  ).toEqual({
    text: "Hello Asha Rao, is 98765 43210 right? [CARD_9]",
    count: 2,
  });
});
