import { describe, expect, it } from "vitest";

import {
  findProblems,
  fixChapters,
  readChapters,
  readLength,
  writeChapters,
} from "./logic";

/** Reads a list and writes it again. */
const tidy = (text: string): string =>
  writeChapters(readChapters(text).chapters);

describe("readChapters", () => {
  it("reads the usual forms", () => {
    expect(
      tidy("0:00 - Intro\n[1:05] Setup\nThe end (12:30)\n3. 13:00 Bye"),
    ).toBe("00:00 Intro\n01:05 Setup\n12:30 The end\n13:00 3. Bye");
  });
  it("drops the frames of video editors", () => {
    expect(tidy("00:01:25:12 Cut\n01:00:00;05 Late")).toBe(
      "0:01:25 Cut\n1:00:00 Late",
    );
    expect(tidy("00:00:05,500 Sub")).toBe("00:05 Sub");
  });
  it("notes lines without a time", () => {
    expect(readChapters("Chapters\n0:00 Intro")).toMatchObject({
      ignored: [1],
    });
  });
  it("reads minutes above 59", () => {
    expect(tidy("75:00 Late")).toBe("1:15:00 Late");
  });
});

describe("findProblems", () => {
  /** Lists the problems of a text. */
  const check = (text: string, length?: string): string[] =>
    findProblems(
      readChapters(text).chapters,
      length ? readLength(length) : undefined,
    );

  it("accepts a correct list", () => {
    expect(check("0:00 A\n0:10 B\n0:20 C", "0:30")).toEqual([]);
  });
  it("finds each broken rule", () => {
    expect(check("0:05 A\n0:30 B")).toHaveLength(2);
    expect(check("0:00 A\n0:09 B\n1:00 C")[0]).toMatch(/lasts 9 s/);
    expect(check("0:00 A\n2:00 B\n1:00 C")[0]).toMatch(/have to go up/);
    expect(check("0:00 A\n1:00\n2:00 C")[0]).toMatch(/no title/);
    expect(check("0:00 A\n1:00 B\n2:00 C", "2:05")[0]).toMatch(/lasts 5 s/);
    expect(check("0:00 A\n1:00 B\n2:00 C", "1:30")[0]).toMatch(
      /after the video ends/,
    );
  });
  it("says nothing about an empty list", () => {
    expect(check("")).toEqual([]);
  });
});

describe("fixChapters", () => {
  it("sorts, shifts and adds a start", () => {
    const { chapters } = readChapters("1:00 B\n0:20 A");
    expect(
      writeChapters(
        fixChapters(chapters, { sort: true, addStart: true, shift: 5 }),
      ),
    ).toBe("00:00 Intro\n00:25 A\n01:05 B");
  });
  it("never goes below zero", () => {
    expect(
      fixChapters([{ seconds: 3, title: "A" }], {
        sort: false,
        addStart: false,
        shift: -9,
      })[0].seconds,
    ).toBe(0);
  });
});
