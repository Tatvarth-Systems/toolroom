import { describe, expect, it } from "vitest";

import {
  drawWinners,
  gatherPeople,
  makeCode,
  readList,
  type Rules,
} from "./logic";
import { readComments } from "./read-comments";

const RULES: Rules = { words: [], tags: 0, excluded: [], perComment: false };

/** Applies some rules to pasted text. */
const gather = (text: string, rules: Partial<Rules> = {}) =>
  gatherPeople(readComments(text).comments, { ...RULES, ...rules });

describe("readComments", () => {
  it("reads one comment per line in several forms", () => {
    expect(
      readComments(
        "@asha_r Count me in\nRohan Mehta: me too: please\nmeera\tyes\nJust Name\n@solo",
      ),
    ).toEqual({
      layout: "lines",
      comments: [
        { name: "asha_r", text: "Count me in" },
        { name: "Rohan Mehta", text: "me too: please" },
        { name: "meera", text: "yes" },
        { name: "Just Name", text: "" },
        { name: "solo", text: "" },
      ],
    });
  });

  it("reads a table by its headings, with line breaks in cells", () => {
    expect(
      readComments(
        'Date,Username,Comment\n2026-12-01,@asha,"Hi, all\n@ben"\n2026-12-01,,x',
      ),
    ).toEqual({
      layout: "table",
      comments: [{ name: "asha", text: "Hi, all\n@ben" }],
    });
  });

  it("reads comments copied from a page and drops its buttons", () => {
    const youtube =
      "@asha-r\n2 days ago (edited)\nGreat video\n@ben you too\n\n3\n\nReply\n2 replies\n@meera\n1 hour ago\n42\n5\nReply";
    expect(readComments(youtube)).toEqual({
      layout: "page",
      comments: [
        { name: "asha-r", text: "Great video @ben you too" },
        { name: "meera", text: "42" },
      ],
    });
    expect(
      readComments("asha.r\n2d\nCount me in\n4 likes\nReply\nben 3h\nyes")
        .comments,
    ).toEqual([
      { name: "asha.r", text: "Count me in" },
      { name: "ben", text: "yes" },
    ]);
  });

  it("reads names with spaces, whether the time comes before or after the comment", () => {
    const expected = [
      { name: "Asha Rao", text: "Count me in" },
      { name: "Kabir Singh", text: "Me too" },
    ];
    for (const text of [
      "Asha Rao\n3 days ago\nCount me in\nReply\nKabir Singh\n2 days ago\nMe too\nReply",
      "Asha Rao\nCount me in\n3d\nLike\nReply\nKabir Singh\nMe too\n2d\nLike\nReply",
    ])
      expect(readComments(text)).toEqual({
        layout: "page",
        comments: expected,
      });
    expect(
      readComments(
        "kabir_s\n2d\nLove it\nAsha Rao\n3d\nCount me in\nmeera.n\n1d\nYes",
      ).comments.map(({ name }) => name),
    ).toEqual(["kabir_s", "Asha Rao", "meera.n"]);
  });

  it("isn't misled by a time in a plain list", () => {
    const lines = Array.from({ length: 20 }, (_, index) => `@user${index} hi`);
    lines[9] = "2 days";
    expect(readComments(lines.join("\n")).layout).toBe("lines");
  });

  it("returns nothing for empty text", () => {
    expect(readComments(" \n ").comments).toEqual([]);
  });
});

describe("gatherPeople", () => {
  it("counts a person once, however the name is written", () => {
    const { people, leftOut } = gather("@Asha one\n@asha two\n@ben hi");
    expect(people.map(({ name }) => name)).toEqual(["Asha", "ben"]);
    expect(leftOut[0].reason).toBe("repeat");
  });

  it("gives a chance per comment on request, but not for the same words", () => {
    const { people, chances } = gather("@asha one\n@asha two\n@asha TWO", {
      perComment: true,
    });
    expect(people[0].chances).toBe(2);
    expect(chances).toBe(2);
    expect(gather("asha\nasha", { perComment: true }).chances).toBe(2);
  });

  it("looks for whole words and hashtags", () => {
    const { people } = gather("@a yesterday\n@b Yes!\n@c #win2026\n@d #win", {
      words: ["yes", "#win"],
    });
    expect(people.map(({ name }) => name)).toEqual(["b", "d"]);
  });

  it("counts different friends, not the person or the host", () => {
    const { people } = gather(
      "@a @ben @ben\n@b @b @cara\n@c @host @cara\n@d @ben @cara",
      { tags: 2, excluded: ["@Host"] },
    );
    expect(people.map(({ name }) => name)).toEqual(["d"]);
  });

  it("takes the first comment that keeps the rules", () => {
    const { people, leftOut } = gather("@a nice\n@a yes\n@host yes", {
      words: ["yes"],
      excluded: readList("@host, other"),
    });
    expect(people).toHaveLength(1);
    expect(leftOut.map(({ reason }) => reason)).toEqual(["words", "excluded"]);
  });
});

describe("drawWinners", () => {
  const { people } = gather("asha\nben\ncara\ndev\nesha");

  it("gives the same result for the same code, whatever the order", async () => {
    const first = await drawWinners(people, "K7QF", 2, 2);
    expect(await drawWinners([...people].reverse(), "K7QF", 2, 2)).toEqual(
      first,
    );
    expect(new Set([...first.winners, ...first.backups]).size).toBe(4);
  });

  it("can't give more winners than people", async () => {
    const draw = await drawWinners(people, "x", 10, 3);
    expect(draw.winners).toHaveLength(5);
    expect(draw.backups).toEqual([]);
  });

  it("is fair, and more chances win more often", async () => {
    const wins = { a: 0, b: 0, c: 0 };
    const field = [
      { key: "a", name: "a", chances: 1 },
      { key: "b", name: "b", chances: 1 },
      { key: "c", name: "c", chances: 2 },
    ];
    // Fixed codes, so this test gives the same counts every time.
    for (let round = 0; round < 4000; round += 1) {
      const { winners } = await drawWinners(field, `code ${round}`, 1, 0);
      wins[winners[0] as keyof typeof wins] += 1;
    }
    expect(Math.abs(wins.a - 1000)).toBeLessThan(120);
    expect(Math.abs(wins.b - 1000)).toBeLessThan(120);
    expect(Math.abs(wins.c - 2000)).toBeLessThan(140);
  });

  it("makes codes in four groups", () => {
    expect(makeCode()).toMatch(
      /^(?:[A-HJKMNP-Z2-9]{4}-){3}[A-HJKMNP-Z2-9]{4}$/,
    );
  });
});
