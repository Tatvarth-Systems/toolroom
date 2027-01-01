import { describe, expect, it } from "vitest";

import {
  addEntry,
  checkEntry,
  fromPlainText,
  mergeEntry,
  splitEntry,
  type Entry,
} from "./cue-list";

const ENTRIES: Entry[] = [
  { id: 1, start: 1, end: 5, text: "One two\nthree four" },
  { id: 2, start: 6, end: 8, text: "Five" },
];

describe("editor", () => {
  it("adds in the right place and leaves the next one alone", () => {
    const { entries, id } = addEntry(ENTRIES, 5.2);
    expect(id).toBe(3);
    expect(entries.map((entry) => entry.id)).toEqual([1, 3, 2]);
    expect(entries[1].end).toBe(6);
  });

  it("splits at the player, or in the middle of the text", () => {
    const [first, second] = splitEntry(ENTRIES, 1, 2);
    expect(first).toMatchObject({ id: 1, end: 2, text: "One two" });
    expect(second).toMatchObject({ start: 2, end: 5, text: "three four" });
    const [before, after] = splitEntry(ENTRIES, 1, 20);
    expect(before).toMatchObject({ end: 3, text: "One two" });
    expect(after).toMatchObject({ start: 3, text: "three four" });
  });

  it("joins with the next one", () => {
    expect(mergeEntry(ENTRIES, 1)).toEqual([
      { id: 1, start: 1, end: 8, text: "One two\nthree four\nFive" },
    ]);
    expect(mergeEntry(ENTRIES, 2)).toEqual(ENTRIES);
  });

  it("notices what is hard to read", () => {
    expect(checkEntry(ENTRIES[0], ENTRIES[1])).toEqual([]);
    expect(
      checkEntry(
        { id: 1, start: 1, end: 2, text: "a".repeat(50) },
        {
          ...ENTRIES[1],
          start: 1.5,
        },
      ),
    ).toHaveLength(3);
    // Twenty characters a second are still fine.
    expect(
      checkEntry({ id: 1, start: 0, end: 2, text: "a".repeat(40) }),
    ).toEqual([]);
    expect(
      checkEntry({ id: 1, start: 0, end: 2, text: "a".repeat(41) }),
    ).toHaveLength(1);
    expect(checkEntry({ id: 1, start: 2, end: 1, text: "" })).toEqual([
      "It ends before it begins.",
      "It is empty.",
    ]);
  });

  it("makes subtitles from plain lines", () => {
    const entries = fromPlainText(
      "First\n\nA somewhat longer second line of text",
      2,
    );
    expect(entries).toHaveLength(2);
    expect(entries[0]).toMatchObject({ start: 2, end: 3.5 });
    expect(entries[1].start).toBeCloseTo(3.6);
  });
});
