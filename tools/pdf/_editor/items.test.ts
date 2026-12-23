import { describe, expect, it } from "vitest";

import type { Mark } from "../_marks/marks";
import {
  boundsOf,
  limitMove,
  moveMark,
  repeatItem,
  resizeItem,
  setText,
  toStamps,
  type Item,
} from "./items";

/** Counts half the size for each letter, so that results are easy to foresee. */
const measure = (text: string, { size }: { size: number }) =>
  text.length * size * 0.5;

const TEXT: Item = {
  id: 1,
  page: 0,
  label: "Text",
  text: { value: "one two", width: 100 },
  mark: {
    kind: "text",
    lines: ["one two"],
    x: 10,
    y: 50,
    font: "sans",
    size: 10,
    color: "#000000",
  },
};

const PICTURE: Mark = {
  kind: "picture",
  picture: "a",
  x: 10,
  y: 20,
  width: 40,
  height: 20,
};

/** Makes an item from a mark. */
const item = (mark: Mark, page = 0): Item => ({
  id: 7,
  page,
  label: "Thing",
  mark,
});

describe("resizeItem", () => {
  it("keeps the shape of pictures and the corner opposite", () => {
    const { mark } = resizeItem(item(PICTURE), [0, 0], -40, 0);
    expect(mark).toMatchObject({ x: -30, y: 0, width: 80, height: 40 });
  });

  it("lets boxes take any shape, but not turn inside out", () => {
    const box: Mark = {
      kind: "shape",
      shape: "box",
      thickness: 1,
      x: 0,
      y: 0,
      width: 50,
      height: 50,
    };
    expect(resizeItem(item(box), [1, 1], 10, -90).mark).toMatchObject({
      width: 60,
      height: 4,
    });
  });

  it("makes letters larger and keeps where lines break", () => {
    const next = resizeItem(TEXT, [1, 1], 35, 0, measure);
    expect(next.mark).toMatchObject({ size: 20, x: 10, lines: ["one two"] });
    expect(next.text?.width).toBe(200);
    // The top edge stays: it was 9.2 above the line and is now 18.4 above it.
    expect(next.mark.kind === "text" && next.mark.y).toBeCloseTo(59.2);
  });
});

describe("setText", () => {
  it("breaks lines that get too long", () => {
    const next = setText(TEXT, { width: 20 }, measure);
    expect(next.mark).toMatchObject({
      lines: ["one", " two"].map((t) => t.trim()),
    });
  });

  it("breaks a word that is wider than a line", () => {
    const next = setText(TEXT, { value: "abcdef", width: 20 }, measure);
    expect(next.mark).toMatchObject({ lines: ["abcd", "ef"] });
  });

  it("keeps empty lines and spaces at the start", () => {
    const next = setText(TEXT, { value: "a\n\n  b" }, measure);
    expect(next.mark).toMatchObject({ lines: ["a", "", "  b"] });
  });
});

describe("moving", () => {
  it("moves both ends of a line", () => {
    const line: Mark = {
      kind: "line",
      from: [0, 10],
      to: [20, 0],
      stroke: "#000000",
      thickness: 1,
    };
    expect(boundsOf(moveMark(line, 5, 5))).toEqual({
      x: 5,
      y: 5,
      width: 20,
      height: 10,
    });
  });

  it("keeps the middle on the page", () => {
    const box = { x: 10, y: 20, width: 40, height: 20 };
    expect(limitMove(box, { width: 100, height: 100 }, -500, 500)).toEqual([
      -30, 70,
    ]);
  });
});

it("repeats a mark at the same distance from the nearest edges", () => {
  let id = 10;
  const copies = repeatItem(
    item({ ...PICTURE, x: 50, y: 70 }),
    [
      { width: 100, height: 100 },
      { width: 200, height: 100 },
      { width: 100, height: 60 },
    ],
    () => id++,
  );
  expect(copies.map(({ page, mark }) => [page, boundsOf(mark)])).toEqual([
    [1, { x: 150, y: 70, width: 40, height: 20 }],
    [2, { x: 50, y: 30, width: 40, height: 20 }],
  ]);
});

it("sorts items by page and keeps their order", () => {
  const [a, b, c] = [item(PICTURE, 2), item(PICTURE, 0), item(TEXT.mark, 2)];
  expect(toStamps([a, b, c])).toEqual([
    { page: 0, marks: [b.mark] },
    { page: 2, marks: [a.mark, c.mark] },
  ]);
});
