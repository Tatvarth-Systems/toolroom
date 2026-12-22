import { describe, expect, it } from "vitest";

import { buildPage, buildPreview, readMessage } from "./logic";

const CODE = {
  html: "<p>Hi</p>\n<p>there</p>",
  css: "p{color:red}",
  js: "first()\nsecond()",
};

describe("buildPreview", () => {
  it("tells the bridge where the visitor's script starts", () => {
    const lines = buildPreview(CODE, "x").split("\n");
    const at = lines.indexOf("first()") + 1;
    expect(at).toBeGreaterThan(1);
    expect(lines.some((line) => line.includes(`)("x",${at})`))).toBe(true);
  });

  it("keeps code inside its own element", () => {
    const page = buildPreview(
      { html: "", css: "a{}</style><b>", js: 'x = "</script><i>"' },
      "x",
    );
    expect(page).toContain("a{}<\\/style><b>");
    expect(page).toContain('x = "<\\/script><i>"');
  });
});

describe("buildPage", () => {
  it("writes a clean page and leaves out empty parts", () => {
    const page = buildPage(CODE);
    expect(page).toContain("<style>\np{color:red}\n</style>");
    expect(page).not.toContain("postMessage");
    expect(buildPage({ html: "x", css: " ", js: "" })).not.toMatch(
      /<style|<script/,
    );
  });
});

describe("readMessage", () => {
  it("accepts only well-formed messages from the current run", () => {
    expect(
      readMessage({ channel: "a", level: "log", text: "x", line: 2 }, "a"),
    ).toEqual({ level: "log", text: "x", line: 2 });
    for (const data of [
      null,
      "x",
      { channel: "b", level: "log", text: "x" },
      { channel: "a", level: "evil", text: "x" },
      { channel: "a", level: "log", text: 1 },
    ])
      expect(readMessage(data, "a")).toBeUndefined();
  });
});
