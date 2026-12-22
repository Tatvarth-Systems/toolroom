import { describe, expect, it } from "vitest";

import {
  continueList,
  insertBlock,
  makeLink,
  TABLE_BLOCK,
  toggleCode,
  toggleLines,
  toggleWrap,
  type Edit,
  type Selection,
} from "./edit";

/** Applies an edit, returning the new text with the selection marked by [ and ]. */
const apply = (text: string, edit: Edit | null): string => {
  if (!edit) return "no change";
  const result = text.slice(0, edit.from) + edit.insert + text.slice(edit.to);
  return `${result.slice(0, edit.selectStart)}[${result.slice(edit.selectStart, edit.selectEnd)}]${result.slice(edit.selectEnd)}`;
};

/** Reads text with the selection marked by [ and ], or a caret marked by |. */
const at = (marked: string): Selection => {
  const caret = marked.indexOf("|");
  if (caret !== -1)
    return { text: marked.replace("|", ""), start: caret, end: caret };
  const start = marked.indexOf("[");
  const end = marked.indexOf("]") - 1;
  return { text: marked.replace("[", "").replace("]", ""), start, end };
};

/** Runs an edit on marked text and shows the result the same way. */
const run = (marked: string, edit: (selection: Selection) => Edit | null) => {
  const selection = at(marked);
  return apply(selection.text, edit(selection));
};

describe("toggleWrap", () => {
  it("wraps a selection, keeping spaces outside", () => {
    expect(run("say [hello ]there", (s) => toggleWrap(s, "**", "bold"))).toBe(
      "say **[hello]** there",
    );
  });

  it("inserts a selected placeholder at a caret", () => {
    expect(run("a | b", (s) => toggleWrap(s, "_", "italic"))).toBe(
      "a _[italic]_ b",
    );
  });

  it("removes markers that are already there", () => {
    expect(
      run("say **[hello]** there", (s) => toggleWrap(s, "**", "bold")),
    ).toBe("say [hello] there");
  });
});

describe("toggleCode", () => {
  it("uses inline code within a line and a fenced block across lines", () => {
    expect(run("run [npm i] now", toggleCode)).toBe("run `[npm i]` now");
    expect(run("[a\nb]", toggleCode)).toBe("```[]\na\nb\n```");
  });
});

describe("makeLink", () => {
  it("links the selected words and selects the address", () => {
    expect(run("see [the docs]", makeLink)).toBe("see [the docs]([https://])");
  });

  it("uses a selected address as the target", () => {
    expect(run("[https://example.com]", makeLink)).toBe(
      "[[link text]](https://example.com)",
    );
  });
});

describe("toggleLines", () => {
  it("adds and removes markers on every selected line", () => {
    expect(run("[one\ntwo]", (s) => toggleLines(s, "bullet"))).toBe(
      "[- one\n- two]",
    );
    expect(run("[- one\n- two]", (s) => toggleLines(s, "bullet"))).toBe(
      "[one\ntwo]",
    );
    expect(run("[a\n\nb]", (s) => toggleLines(s, "numbered"))).toBe(
      "[1. a\n\n2. b]",
    );
  });

  it("replaces another marker and keeps indentation", () => {
    expect(run("[- one\n  - two]", (s) => toggleLines(s, "task"))).toBe(
      "[- [ ] one\n  - [ ] two]",
    );
    expect(run("[1. one]", (s) => toggleLines(s, "quote"))).toBe("[> one]");
  });

  it("keeps the caret in place on one line", () => {
    expect(run("Ti|tle", (s) => toggleLines(s, "heading"))).toBe("## Ti[]tle");
    expect(run("## Ti|tle", (s) => toggleLines(s, "heading"))).toBe("Ti[]tle");
  });
});

describe("insertBlock", () => {
  it("puts a block on lines of its own", () => {
    expect(run("Text|", (s) => insertBlock(s, "---"))).toBe("Text\n\n---[]\n");
    expect(run("|", (s) => insertBlock(s, TABLE_BLOCK, [2, 10]))).toBe(
      "| [Column 1] | Column 2 |\n| --- | --- |\n| Text | Text |\n",
    );
  });
});

describe("continueList", () => {
  it("continues bullets, numbers, tasks and quotes", () => {
    expect(run("- one|", continueList)).toBe("- one\n- []");
    expect(run("  9. nine|", continueList)).toBe("  9. nine\n  10. []");
    expect(run("- [x] done|", continueList)).toBe("- [x] done\n- [ ] []");
    expect(run("> quoted|", continueList)).toBe("> quoted\n> []");
  });

  it("ends the list on an empty item and ignores other lines", () => {
    expect(run("- one\n- |", continueList)).toBe("- one\n[]");
    expect(run("plain|", continueList)).toBe("no change");
    expect(run("- on|e", continueList)).toBe("no change");
  });
});
