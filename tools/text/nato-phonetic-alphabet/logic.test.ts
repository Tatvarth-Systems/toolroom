import { describe, expect, it } from "vitest";

import {
  looksSpelled,
  readBack,
  spell,
  spellInline,
  spellList,
  type SpellOptions,
} from "./logic";

const PLAIN: SpellOptions = { radioNumbers: false, markCase: false };

describe("spell", () => {
  it("spells a booking code with words between", () => {
    expect(spellInline(spell("PNR 4B9", PLAIN))).toBe(
      "Papa November Romeo / Four Bravo Nine",
    );
  });

  it("uses radio numbers and marks capitals when asked", () => {
    expect(
      spellInline(spell("a3B9", { radioNumbers: true, markCase: true })),
    ).toBe("small Alfa Tree capital Bravo Niner");
  });

  it("names symbols and keeps characters without a word", () => {
    expect(spellInline(spell("me@site.in", PLAIN))).toBe(
      "Mike Echo at Sierra India Tango Echo dot India November",
    );
    expect(spellInline(spell("Ré नम", PLAIN))).toBe("Romeo Echo / न म");
  });

  it("lists one character per line", () => {
    expect(spellList(spell("A1 b", PLAIN))).toBe("A  Alfa\n1  One\n\nb  Bravo");
  });
});

describe("readBack", () => {
  it("reads code words, variants and numbers", () => {
    expect(readBack("Papa November Romeo / Four Bravo Niner")).toEqual({
      text: "PNR 4B9",
      unknown: [],
    });
    expect(readBack("alpha juliet x-ray whisky tree fife").text).toBe("AJXW35");
  });

  it("reads capitals, small letters and symbols", () => {
    expect(readBack("small Mike Echo at Sierra dot India November").text).toBe(
      "mE@S.IN",
    );
  });

  it("lists words it doesn't know", () => {
    expect(readBack("Alfa Banana Bravo")).toEqual({
      text: "AB",
      unknown: ["Banana"],
    });
  });

  it("round-trips spelled text", () => {
    const text = "Flight AI 302 / Gate B12";
    expect(readBack(spellInline(spell(text, PLAIN))).text).toBe(
      "FLIGHT AI 302 / GATE B12",
    );
  });
});

describe("looksSpelled", () => {
  it("tells code words from ordinary text", () => {
    expect(looksSpelled("Bravo Oscar Oscar Kilo")).toBe(true);
    expect(looksSpelled("Hotel booking for two")).toBe(false);
    expect(looksSpelled("Bravo")).toBe(false);
  });
});
