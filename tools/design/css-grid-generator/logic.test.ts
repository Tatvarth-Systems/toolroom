import { describe, expect, it } from "vitest";

import {
  between,
  cardCss,
  columnsAt,
  gridCss,
  gridHtml,
  isTrack,
  namedAreas,
  overlaps,
  trackList,
  withoutTrack,
  type Area,
  type GridSettings,
} from "./logic";

const header: Area = {
  id: 1,
  name: "Header",
  column: 0,
  row: 0,
  wide: 2,
  tall: 1,
};
const main: Area = {
  id: 2,
  name: "main",
  column: 1,
  row: 1,
  wide: 1,
  tall: 1,
};
const settings: GridSettings = {
  columns: ["200px", "1fr"],
  rows: ["auto", "1fr"],
  areas: [main, header],
  columnGap: 16,
  rowGap: 16,
  placement: "names",
  stack: false,
  fullHeight: false,
};

describe("tracks", () => {
  it("accepts sizes that CSS accepts", () => {
    for (const size of [
      "1fr",
      " 0.5fr",
      "200px",
      "12.5rem",
      "0",
      "auto",
      "min-content",
      "minmax(100px, 1fr)",
      "minmax(0,1fr)",
      "fit-content(20ch)",
    ])
      expect(isTrack(size), size).toBe(true);
  });

  it("refuses everything else", () => {
    for (const size of [
      "",
      "200",
      "fr",
      "-1fr",
      "1fr 1fr",
      "minmax(1fr, 200px)",
      "1fr; color: red",
      "url(x)",
    ])
      expect(isTrack(size), size).toBe(false);
  });

  it("shortens repeated sizes", () => {
    expect(trackList(["1fr", "1fr"])).toBe("1fr 1fr");
    expect(trackList(["200px", "1fr", "1fr", "1fr", "auto"])).toBe(
      "200px repeat(3, 1fr) auto",
    );
  });
});

describe("blocks", () => {
  it("spans the cells between two corners in any order", () => {
    expect(between({ column: 3, row: 0 }, { column: 1, row: 2 })).toEqual({
      column: 1,
      row: 0,
      wide: 3,
      tall: 3,
    });
  });

  it("notices shared cells", () => {
    expect(overlaps(header, main)).toBe(false);
    expect(overlaps(header, { ...main, row: 0 })).toBe(true);
  });

  it("shrinks, moves or drops blocks when a track goes", () => {
    const left = withoutTrack([header, main], "column", 0);
    expect(left).toEqual([
      { ...header, wide: 1 },
      { ...main, column: 0 },
    ]);
    expect(withoutTrack([header, main], "row", 1)).toEqual([header]);
  });

  it("gives safe names that are used once", () => {
    const names = ["Main Text!", "main text", "2nd", "auto", "layout"].map(
      (name, column) => ({ ...main, name, column }),
    );
    expect(namedAreas(names).map(({ name }) => name)).toEqual([
      "main-text",
      "main-text-2",
      "area-2nd",
      "auto-2",
      "layout-2",
    ]);
  });
});

describe("code", () => {
  it("draws the grid with names", () => {
    expect(gridCss(settings)).toBe(`.layout {
  display: grid;
  gap: 16px;
  grid-template-columns: 200px 1fr;
  grid-template-rows: auto 1fr;
  grid-template-areas:
    "header header"
    ". main";
}

.header {
  grid-area: header;
}

.main {
  grid-area: main;
}`);
  });

  it("places blocks by line and waits for wide screens", () => {
    const css = gridCss({
      ...settings,
      placement: "lines",
      stack: true,
      rowGap: 8,
      fullHeight: true,
    });
    expect(css).toContain(".layout {\n  display: grid;\n  gap: 8px 16px;\n}");
    expect(css).toContain(
      "@media (min-width: 40rem) {\n  .layout {\n    grid-template-columns: 200px 1fr;",
    );
    expect(css).toContain("    min-height: 100dvh;");
    expect(css).toContain("    grid-column: 1 / 3;\n    grid-row: 1;");
  });

  it("lists blocks in reading order", () => {
    expect(gridHtml([])).toBe('<div class="layout">\n</div>');
    expect(gridHtml([main, header])).toBe(
      '<div class="layout">\n  <div class="header">header</div>\n  <div class="main">main</div>\n</div>',
    );
  });
});

describe("cards", () => {
  it("writes columns that adapt", () => {
    expect(cardCss({ min: 240, gap: 16, stretch: false })).toContain(
      "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
    );
  });

  it("counts the columns like a browser", () => {
    const card = { min: 240, gap: 16 };
    expect([200, 495, 496, 752, 1280].map((w) => columnsAt(w, card))).toEqual([
      1, 1, 2, 3, 5,
    ]);
  });
});
