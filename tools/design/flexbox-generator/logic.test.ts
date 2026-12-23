import { describe, expect, it } from "vitest";

import {
  asStyle,
  boxStyle,
  flexCss,
  flexHtml,
  itemStyle,
  plainItem,
  type Box,
} from "./logic";

const box: Box = {
  direction: "row",
  justify: "flex-start",
  align: "stretch",
  lines: "normal",
  wrap: false,
  gap: 0,
  height: 0,
};
const items = [plainItem(1, "Logo"), plainItem(2, "Menu")];

describe("boxStyle", () => {
  it("leaves out defaults", () => {
    expect(boxStyle(box)).toEqual([["display", "flex"]]);
  });

  it("writes everything that differs", () => {
    expect(
      asStyle(
        boxStyle({
          ...box,
          direction: "column",
          justify: "center",
          align: "center",
          gap: 12,
          height: 300,
        }),
      ),
    ).toEqual({
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      gap: "12px",
      minHeight: "300px",
    });
  });

  it("aligns lines only when there can be several", () => {
    const lines = { ...box, lines: "center" } as const;
    expect(boxStyle(lines)).toHaveLength(1);
    expect(boxStyle({ ...lines, wrap: true })).toContainEqual([
      "align-content",
      "center",
    ]);
  });
});

describe("itemStyle", () => {
  it("writes flex as one value", () => {
    expect(itemStyle(items[0], "row")).toEqual([]);
    expect(
      itemStyle({ ...items[0], grow: 1, basis: 200, order: -1 }, "row"),
    ).toEqual([
      ["flex", "1 1 200px"],
      ["order", "-1"],
    ]);
    expect(itemStyle({ ...items[0], basis: 0 }, "row")).toEqual([
      ["flex", "0 1 0"],
    ]);
  });

  it("pushes along the direction", () => {
    const pushed = { ...items[0], push: true };
    expect(itemStyle(pushed, "row")).toEqual([["margin-left", "auto"]]);
    expect(itemStyle(pushed, "column")).toEqual([["margin-top", "auto"]]);
  });
});

describe("code", () => {
  it("writes rules only for items that need one", () => {
    expect(flexCss(box, items)).toBe(".row {\n  display: flex;\n}");
    expect(flexCss(box, [items[0], { ...items[1], push: true }])).toBe(
      ".row {\n  display: flex;\n}\n\n.row > :nth-child(2) {\n  margin-left: auto;\n}",
    );
  });

  it("writes one rule for equal items", () => {
    expect(
      flexCss(
        box,
        items.map((item) => ({ ...item, grow: 1 })),
      ),
    ).toContain(".row > * {\n  flex: 1 1 auto;\n}");
  });

  it("escapes labels", () => {
    expect(flexHtml([plainItem(1, "<b> & co")])).toContain(
      "<div>&lt;b&gt; &amp; co</div>",
    );
  });
});
