import { describe, expect, it } from "vitest";

import { toRuns, wrapRuns, type Run } from "./cue-lines";

/** Counts letters, as if all were equally wide. */
const measure = (runs: readonly Run[]) =>
  runs.reduce((sum, { text }) => sum + text.length, 0);
/** Reads lines back as plain text. */
const plain = (lines: readonly Run[][]) =>
  lines.map((line) => line.map(({ text }) => text).join(""));

describe("lines of subtitles", () => {
  it("knows formatting across lines", () => {
    const lines = toRuns("a <i>b\nc</i> d");
    expect(
      lines.map((line) => line.map(({ text, i }) => `${text}|${i}`)),
    ).toEqual([
      ["a |false", "b|true"],
      ["c|true", " d|false"],
    ]);
  });

  it("wraps between words and keeps the look", () => {
    const wrapped = wrapRuns(
      toRuns("one two <b>three four</b> five"),
      9,
      measure,
    );
    expect(plain(wrapped)).toEqual(["one two", "three", "four five"]);
    expect(wrapped[2]).toMatchObject([
      { text: "four", b: true },
      { text: " five", b: false },
    ]);
  });

  it("keeps lines that fit in one piece", () => {
    expect(wrapRuns(toRuns("مرحبا بك"), 20, measure)).toHaveLength(1);
    expect(wrapRuns(toRuns("مرحبا بك"), 20, measure)[0]).toHaveLength(1);
  });

  it("breaks text without spaces", () => {
    expect(plain(wrapRuns(toRuns("字幕を長く書く"), 3, measure))).toEqual([
      "字幕を",
      "長く書",
      "く",
    ]);
  });
});
