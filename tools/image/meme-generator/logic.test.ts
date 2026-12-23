import { describe, expect, it } from "vitest";

import { fitText, LINE, wrapText } from "./logic";

/** Every letter is half as wide as it is high. */
const measure = (line: string) => line.length / 2;

describe("captions", () => {
  it("break between words and keep typed breaks", () => {
    expect(wrapText("one two three", 4, measure)).toEqual(["one two", "three"]);
    expect(wrapText("one\ntwo", 99, measure)).toEqual(["one", "two"]);
    expect(wrapText("incomprehensible", 2, measure)).toEqual([
      "incomprehensible",
    ]);
  });

  it("are as large as allowed when they are short", () => {
    const room = { width: 400, height: 200, largest: 60 };
    expect(fitText("Hi", room, measure)).toEqual({ text: "Hi", size: 60 });
  });

  it("leave no word alone in the last line", () => {
    const room = { width: 400, height: 200, largest: 40 };
    expect(fitText("when the seller says is fresh", room, measure).text).toBe(
      "when the seller\nsays is fresh",
    );
  });

  it("shrink until everything fits", () => {
    const room = { width: 400, height: 100, largest: 60 };
    for (const text of [
      "when the code works and nobody knows why it does that at all",
      "supercalifragilisticexpialidocious",
    ]) {
      const { text: broken, size } = fitText(text, room, measure);
      const lines = broken.split("\n");
      expect(lines.join(" ")).toBe(text);
      expect(lines.length * size * LINE).toBeLessThanOrEqual(room.height);
      for (const line of lines)
        expect(measure(line) * size).toBeLessThanOrEqual(room.width);
    }
  });
});
