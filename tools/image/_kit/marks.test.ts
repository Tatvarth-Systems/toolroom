import { describe, expect, it } from "vitest";

import {
  arrowOutline,
  boundsOf,
  handlesOf,
  isOn,
  keepMark,
  moveMark,
  pullMark,
  stepNumbers,
  type LineMark,
  type Mark,
  type TextMark,
} from "./marks";

const color = "#ff0000";
const arrow: LineMark = {
  id: 1,
  kind: "arrow",
  color,
  thick: 10,
  from: { x: 100, y: 100 },
  to: { x: 300, y: 100 },
};
const box: Mark = {
  id: 2,
  kind: "box",
  color,
  thick: 5,
  x: 50,
  y: 60,
  width: 100,
  height: 80,
};
const text: TextMark = {
  id: 3,
  kind: "text",
  color,
  text: "Hi",
  x: 200,
  y: 200,
  size: 20,
  font: "sans",
  bold: true,
  align: "center",
  ground: "none",
  groundColor: "#ffffff",
  angle: 0,
};
/** Stands in for a real measurement. */
const measure = () => ({ width: 60, height: 40 });

describe("marks", () => {
  it("know their area", () => {
    expect(boundsOf(text, measure)).toEqual({
      x: 170,
      y: 180,
      width: 60,
      height: 40,
    });
    expect(boundsOf(arrow, measure)).toMatchObject({ x: 85, width: 230 });
  });

  it("move as a whole", () => {
    expect(moveMark(arrow, 5, -5)).toMatchObject({
      from: { x: 105, y: 95 },
      to: { x: 305, y: 95 },
    });
    const pen: Mark = {
      id: 4,
      kind: "pen",
      color,
      thick: 2,
      points: [
        { x: 1, y: 1 },
        { x: 3, y: 5 },
      ],
    };
    expect(moveMark(pen, 1, 1)).toMatchObject({
      points: [
        { x: 2, y: 2 },
        { x: 4, y: 6 },
      ],
    });
  });

  it("can't be lost outside of the picture", () => {
    const gone = moveMark(box, 5000, 0);
    const kept = keepMark(gone, boundsOf(gone, measure), {
      width: 400,
      height: 300,
    });
    expect(kept).toMatchObject({ x: 350, y: 60 });
    expect(
      keepMark(box, boundsOf(box, measure), { width: 400, height: 300 }),
    ).toBe(box);
  });

  it("change their size by the handles", () => {
    expect(handlesOf(arrow, boundsOf(arrow, measure))).toHaveLength(2);
    const area = boundsOf(box, measure);
    expect(pullMark(arrow, 0, { x: 0, y: 0 }, area)).toMatchObject({
      from: { x: 0, y: 0 },
      to: arrow.to,
    });
    expect(pullMark(box, 0, { x: 20, y: 10 }, area)).toMatchObject({
      x: 20,
      y: 10,
      width: 30,
      height: 50,
    });
    const larger = pullMark(
      text,
      0,
      { x: 260, y: 240 },
      boundsOf(text, measure),
    );
    expect(larger).toMatchObject({ size: 40, x: 200, y: 200 });
  });

  it("are found under the pointer", () => {
    const area = boundsOf(arrow, measure);
    expect(isOn(arrow, area, { x: 200, y: 105 }, 2)).toBe(true);
    expect(isOn(arrow, area, { x: 200, y: 130 }, 2)).toBe(false);
    const upright: TextMark = { ...text, angle: 90 };
    const wide = boundsOf(upright, measure);
    expect(isOn(upright, wide, { x: 200, y: 228 }, 0)).toBe(true);
    expect(isOn(upright, wide, { x: 228, y: 200 }, 0)).toBe(false);
  });

  it("number the steps in order, also after one is taken out", () => {
    const steps: Mark[] = [7, 8, 9].map((id) => ({
      id,
      kind: "step",
      color,
      x: 0,
      y: 0,
      size: 10,
    }));
    expect(stepNumbers([steps[0], box, steps[2]]).get(9)).toBe(2);
  });

  it("draw an arrow that ends exactly at its point", () => {
    const outline = arrowOutline(arrow);
    expect(outline[3]).toEqual({ x: 300, y: 100 });
    const dot = arrowOutline({ ...arrow, to: arrow.from });
    for (const { x, y } of dot) {
      expect(Number.isFinite(x)).toBe(true);
      expect(Number.isFinite(y)).toBe(true);
    }
  });
});
