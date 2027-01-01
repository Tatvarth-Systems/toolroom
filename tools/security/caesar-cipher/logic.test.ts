import { describe, expect, it } from "vitest";

import { content } from "./content";
import { atbash, caesar, guessKey, tryAllShifts, vigenere } from "./logic";

const PASSAGE =
  "It was a bright cold day in April, and the clocks were striking. The people of the town walked slowly to the market, where a man with a small cart sold fruit and bread. Nobody spoke about the letter that had come in the morning, although everybody had read it before breakfast.";

describe("ciphers", () => {
  it("match well-known examples", () => {
    expect(caesar("THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG", -3)).toBe(
      "QEB NRFZH YOLTK CLU GRJMP LSBO QEB IXWV ALD",
    );
    expect(caesar("Hello, World! 42", 13)).toBe("Uryyb, Jbeyq! 42");
    expect(atbash("Wizard")).toBe("Draziw");
    expect(vigenere("attackatdawn", "LEMON", 1)).toBe("lxfopvefrnhr");
  });

  it("can be undone", () => {
    expect(caesar(caesar(PASSAGE, 9), -9)).toBe(PASSAGE);
    expect(atbash(atbash(PASSAGE))).toBe(PASSAGE);
    expect(vigenere(vigenere(PASSAGE, "Key 1", 1), "key", -1)).toBe(PASSAGE);
  });

  it("leave other scripts and an empty key alone", () => {
    expect(caesar("नमस्ते é 5", 5)).toBe("नमस्ते é 5");
    expect(vigenere("abc", "123", 1)).toBe("abc");
  });
});

describe("tryAllShifts", () => {
  it.each([
    "Meet me at the bridge at nine",
    "ATTACK AT DAWN",
    "HELLO WORLD",
    "the key is under the mat",
    PASSAGE,
  ])("puts the right answer first for %s", (text) => {
    for (const shift of [1, 3, 13, 25])
      expect(tryAllShifts(caesar(text, shift))[0]).toEqual({ shift, text });
  });

  it("lists every shift once", () => {
    const shifts = tryAllShifts("abc").map(({ shift }) => shift);
    expect(shifts.sort((a, b) => a - b)).toEqual(
      Array.from({ length: 25 }, (_, index) => index + 1),
    );
  });
});

describe("guessKey", () => {
  it.each(["LEMON", "TIGER", "K", "SECRET"])("finds %s", (key) => {
    expect(guessKey(vigenere(PASSAGE, key, 1))).toBe(key);
  });

  it("doesn't guess from a short text", () => {
    expect(guessKey("lxfopvefrnhr")).toBeUndefined();
  });
});

it("backs the examples on the page", () => {
  /** Reads a result from the table. */
  const cell = (row: number) =>
    content.sections[0].table?.rows[row][2].replaceAll("`", "");
  expect(caesar("HELLO", 3)).toBe("KHOOR");
  expect(cell(0)).toBe(caesar("CIPHER", 3));
  expect(cell(1)).toBe(caesar("CIPHER", 13));
  expect(cell(2)).toBe(atbash("CIPHER"));
  expect(cell(3)).toBe(vigenere("CIPHER", "LEMON", 1));
});
