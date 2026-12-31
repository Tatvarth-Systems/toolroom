import { describe, expect, it } from "vitest";

import { COUNTRIES } from "./countries";
import { chatHtml, chatLink, readPhone } from "./logic";

/** Finds a country by name. */
const country = (name: string) =>
  COUNTRIES.find((entry) => entry.name === name)!;
const INDIA = country("India");

describe("readPhone", () => {
  it.each([
    "98765 43210",
    "098765-43210",
    "+91 98765 43210",
    "0091 98765 43210",
    "919876543210",
    "(+91) 98765.43210",
    "tel:+919876543210",
  ])("reads %s", (text) => {
    expect(readPhone(text, INDIA)).toEqual({ number: "919876543210" });
  });

  it("keeps a number that only starts like the country code", () => {
    expect(readPhone("9198765432", INDIA).number).toBe("919198765432");
  });

  it("trusts a number with its own code", () => {
    expect(readPhone("+44 (0)7700 900123", INDIA).number).toBe("447700900123");
  });

  it("checks complete numbers too", () => {
    expect(readPhone("+91 98765 4321", INDIA).warning).toContain("10 digits");
    expect(readPhone("+91 098765 43210", INDIA)).toEqual({
      number: "919876543210",
    });
    expect(readPhone("+61 412 345 67", INDIA).warning).toContain("Australia");
  });

  it("keeps the zero of an Italian landline", () =>
    expect(readPhone("06 1234 5678", country("Italy")).number).toBe(
      "390612345678",
    ));

  it("points out numbers with the wrong length", () => {
    expect(readPhone("98765 4321", INDIA).warning).toContain("10 digits");
    expect(readPhone("12", INDIA).error).toBeTruthy();
    expect(readPhone("+1234567890123456", INDIA).error).toBeTruthy();
    expect(readPhone("call me", INDIA).error).toBeTruthy();
    expect(readPhone("  ", INDIA)).toEqual({});
  });
});

describe("chatLink", () => {
  it("encodes the message", () => {
    expect(chatLink("919876543210", "Hi! Is it *free* & new?\n🙂")).toBe(
      "https://wa.me/919876543210?text=Hi!%20Is%20it%20*free*%20%26%20new%3F%0A%F0%9F%99%82",
    );
    expect(chatLink("", "Look")).toBe("https://wa.me/?text=Look");
    expect(chatLink("919876543210", " ")).toBe("https://wa.me/919876543210");
  });

  it("gives HTML that a message can't break", () => {
    expect(chatHtml(chatLink("1", '"><b>'))).not.toContain("<b>");
  });
});

describe("COUNTRIES", () => {
  it("has each name once", () => {
    expect(new Set(COUNTRIES.map(({ name }) => name)).size).toBe(
      COUNTRIES.length,
    );
  });
});
