import { describe, expect, it } from "vitest";

import {
  escapeXml,
  fitPaper,
  fitText,
  makeDrawing,
  roughMeasure,
  wrapText,
} from "./draw";
import {
  fields,
  freeId,
  list,
  readWorkFile,
  whole,
  writeWorkFile,
} from "./work";

describe("escapeXml", () => {
  it("keeps markup and broken characters out of the picture", () => {
    expect(escapeXml('<b a="1">&\u0001\ud800x')).toBe(
      "&lt;b a=&quot;1&quot;&gt;&amp;x",
    );
    expect(escapeXml("आशा 🙂")).toBe("आशा 🙂");
  });
});

describe("fitText and wrapText", () => {
  it("shortens only what is too long", () => {
    expect(fitText("Short", 100, 10, roughMeasure)).toBe("Short");
    const cut = fitText("A rather long name", 50, 10, roughMeasure);
    expect(cut).toMatch(/…$/);
    expect(roughMeasure(cut, 10)).toBeLessThanOrEqual(50);
  });

  it("breaks at spaces and shortens the last line", () => {
    expect(wrapText("Head of sales", 200, 10, 2, roughMeasure)).toEqual([
      "Head of sales",
    ]);
    const lines = wrapText(
      "Regional head of sales and service",
      80,
      10,
      2,
      roughMeasure,
    );
    expect(lines).toHaveLength(2);
    expect(lines[1]).toMatch(/…$/);
    expect(wrapText("  ", 80, 10, 2, roughMeasure)).toEqual([]);
  });
});

describe("fitPaper", () => {
  it("turns the sheet for a wide picture and stays inside it", () => {
    const wide = fitPaper(makeDrawing([], 2000, 600), "a4");
    expect(wide.isLandscape).toBe(true);
    expect(wide.width).toBeLessThanOrEqual(277);
    const tall = fitPaper(makeDrawing([], 600, 2000), "a4");
    expect(tall.isLandscape).toBe(false);
    expect(tall.height).toBeLessThanOrEqual(277);
    expect(fitPaper(makeDrawing([], 100, 100), "a4").scale).toBe(1.25);
  });
});

describe("saved files", () => {
  it("opens only files of the same tool", () => {
    const file = writeWorkFile("gantt-chart-maker", { title: "Move" });
    expect(readWorkFile("gantt-chart-maker", file)).toEqual({ title: "Move" });
    expect(readWorkFile("org-chart-maker", file)).toBeUndefined();
    expect(readWorkFile("org-chart-maker", "not json")).toBeUndefined();
    expect(readWorkFile("org-chart-maker", "[1]")).toBeUndefined();
  });

  it("reads damaged values as their fallback", () => {
    expect(whole("7", 1, 9, 3)).toBe(3);
    expect(whole(12, 1, 9, 3)).toBe(3);
    expect(fields(null)).toEqual({});
    expect(
      list([1, "a", 2, 3], 3, (x) => (typeof x === "number" ? x : undefined)),
    ).toEqual([1, 2]);
    expect(freeId([{ id: "4" }, { id: "x" }])).toBe("5");
  });
});
