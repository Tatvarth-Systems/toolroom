import { describe, expect, it } from "vitest";

import { fromMorse, looksLikeMorse, MORSE_TABLE, toMorse } from "./logic";

describe("toMorse", () => {
  it("writes letters, numbers and punctuation", () => {
    expect(toMorse("SOS")).toEqual({ code: "... --- ...", unknown: [] });
    expect(toMorse("Hi 2 you!").code).toBe(
      ".... .. / ..--- / -.-- --- ..- -.-.--",
    );
    expect(toMorse("Line one\nTwo").code).toBe(
      ".-.. .. -. . / --- -. .\n- .-- ---",
    );
  });

  it("uses plain letters for accents without a code, and lists what it can't write", () => {
    expect(toMorse("Café é").code).toBe("-.-. .- ..-. ..-.. / ..-..");
    expect(toMorse("à").code).toBe(".-");
    expect(toMorse("Hi नमस्ते ☺").unknown).toEqual([
      "न",
      "म",
      "स",
      "्",
      "त",
      "े",
      "☺",
    ]);
  });

  it("writes curly quotes as plain ones", () => {
    expect(toMorse("’").code).toBe(".----.");
  });
});

describe("fromMorse", () => {
  it("reads letters and words", () => {
    expect(fromMorse(".... . .-.. .-.. --- / .-- --- .-. .-.. -..")).toEqual({
      text: "HELLO WORLD",
      unknown: [],
    });
  });

  it("accepts other dot, dash and word marks", () => {
    expect(fromMorse("··· −−− ···")).toEqual({ text: "SOS", unknown: [] });
    expect(fromMorse("... --- | ...").text).toBe("SO S");
    expect(fromMorse(".-   -...").text).toBe("A B");
    expect(fromMorse("...---...").text).toBe("SOS");
  });

  it("marks codes it doesn't know", () => {
    expect(fromMorse(".- ........ -...")).toEqual({
      text: "A�B",
      unknown: ["........"],
    });
  });

  it("round-trips text", () => {
    const text = "THE QUICK BROWN FOX: 1, 2, 3?";
    expect(fromMorse(toMorse(text).code).text).toBe(text);
  });
});

describe("looksLikeMorse", () => {
  it("tells Morse from text", () => {
    expect(looksLikeMorse("... --- ...")).toBe(true);
    expect(looksLikeMorse("·−· / −−")).toBe(true);
    expect(looksLikeMorse("SOS")).toBe(false);
    expect(looksLikeMorse("well...")).toBe(false);
    expect(looksLikeMorse("  ")).toBe(false);
  });
});

describe("MORSE_TABLE", () => {
  it("lists letters, then numbers, then punctuation", () => {
    const chars = MORSE_TABLE.map(([char]) => char);
    expect(chars.slice(0, 3)).toEqual(["A", "B", "C"]);
    expect(chars.slice(26, 28)).toEqual(["0", "1"]);
    expect(chars.indexOf("É")).toBeGreaterThan(chars.indexOf("?"));
  });
});
