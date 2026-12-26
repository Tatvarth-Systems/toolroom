import { describe, expect, it } from "vitest";

import {
  breakLines,
  findRuns,
  isLooping,
  listenThrough,
  measureFrames,
  SPEECH_RATE,
  toCues,
  type Word,
} from "./speech-parts";

/** Makes sound from stretches of seconds and loudness. */
const makeSound = (parts: readonly (readonly [number, number])[]) =>
  Int16Array.from(
    parts.flatMap(([seconds, loud]) =>
      Array.from(
        { length: seconds * SPEECH_RATE },
        (_, index) => Math.sin(index / 5) * loud * 32767,
      ),
    ),
  );

/** Spreads words evenly over a stretch. */
const say = (text: string, start: number, end: number): Word[] => {
  const words = text.split(" ");
  const step = (end - start) / words.length;
  return words.map((word, index) => ({
    text: ` ${word}`,
    start: start + index * step,
    end: start + (index + 1) * step,
  }));
};

describe("finding speech", () => {
  it("hears quiet speakers beside loud ones", () => {
    const runs = findRuns(
      measureFrames(
        makeSound([
          [2, 0.5],
          [6, 0],
          [2, 0.002],
          [1, 0],
        ]),
      ),
    );
    expect(runs.map(([from, to]) => [from / 50, to / 50])).toEqual([
      [0, 2],
      [8, 10],
    ]);
  });

  it("notices when the model is stuck", () => {
    expect(isLooping("Kerala Akram, ".repeat(9))).toBe(true);
    expect(isLooping("hahahahahahahahahaha")).toBe(true);
    expect(isLooping("We go on, and on, and then we go home again.")).toBe(
      false,
    );
  });
});

describe("listening to long recordings", () => {
  it("cuts in pauses and leaves nothing out", async () => {
    const sound = makeSound([
      [20, 0.3],
      [1, 0],
      [20, 0.3],
      [1, 0],
      [70, 0.3],
    ]);
    const lengths: number[] = [];
    const { words } = await listenThrough(sound, async (piece) => {
      const seconds = piece.length / SPEECH_RATE;
      lengths.push(seconds);
      return say("a b c d", 0.2, seconds);
    });
    expect(Math.max(...lengths)).toBeLessThan(30);
    expect(lengths.reduce((a, b) => a + b, 0)).toBeGreaterThan(109);
    expect(
      words.every(({ start }, i) => !i || start >= words[i - 1].start),
    ).toBe(true);
  });

  it("asks again from where the model stopped", async () => {
    const begun: number[] = [];
    let calls = 0;
    const { words } = await listenThrough(
      makeSound([[20, 0.3]]),
      async (piece) => {
        begun.push(20 - piece.length / SPEECH_RATE);
        calls += 1;
        return calls === 1
          ? say("one two three", 0, 3)
          : say("four", 0, piece.length / SPEECH_RATE);
      },
    );
    expect(begun[1]).toBeGreaterThan(2);
    expect(begun[1]).toBeLessThan(4);
    expect(words.slice(0, 4).map(({ text }) => text.trim())).toEqual([
      "one",
      "two",
      "three",
      "four",
    ]);
  });

  it("drops words that are invented after the end", async () => {
    const { words } = await listenThrough(makeSound([[3, 0.3]]), async () => [
      ...say("all of it", 0.2, 3),
      { text: " Thank", start: 29.9, end: 29.9 },
    ]);
    expect(words).toHaveLength(3);
  });

  it("moves on when there is only music", async () => {
    let calls = 0;
    const { words } = await listenThrough(makeSound([[56, 0.3]]), async () => {
      calls += 1;
      return [
        ...say("oh", 0.5, 1.2),
        { text: " ♪", start: 1.2, end: 1.3 },
        { text: " [Music]", start: 1.3, end: 1.4 },
      ];
    });
    expect(calls).toBeLessThan(12);
    expect(words.every(({ text }) => text === " oh")).toBe(true);
  });

  it("tries strictly after a loop, and always comes to an end", async () => {
    const tries: boolean[] = [];
    await listenThrough(makeSound([[4, 0.3]]), async (_, isStrict) => {
      tries.push(isStrict);
      return isStrict ? [] : say("no no no no no no no no", 0, 4);
    });
    expect(tries).toEqual([false, true]);
  });
});

describe("making subtitles", () => {
  it("ends at sentences and pauses, and starts with the sound", () => {
    const cues = toCues(
      [
        ...say("This is one.", 1.4, 2.4),
        ...say("Then comes", 2.5, 3.2),
        ...say("a pause", 5, 5.6),
      ],
      [1.05, 4.9],
    );
    expect(cues.map(({ start, text }) => [start, text])).toEqual([
      [1.05, "This is one."],
      [2.5, "Then comes"],
      [4.9, "a pause"],
    ]);
    expect(cues[0].end).toBe(2.5);
    expect(cues[2].end).toBeCloseTo(5.9);
  });

  it("keeps subtitles short enough to read", () => {
    const cues = toCues(say("word ".repeat(80).trim(), 0, 40), [0]);
    for (const { start, end, text } of cues) {
      expect(end - start).toBeLessThan(6.5);
      expect(text.split("\n").length).toBeLessThan(3);
      expect(text.length).toBeLessThan(86);
    }
  });

  it("breaks lines near the middle, best after a comma", () => {
    expect(
      breakLines(
        "When the rain had stopped at last, we went out to the garden",
      ),
    ).toBe("When the rain had stopped at last,\nwe went out to the garden");
    expect(breakLines("Short")).toBe("Short");
  });
});
