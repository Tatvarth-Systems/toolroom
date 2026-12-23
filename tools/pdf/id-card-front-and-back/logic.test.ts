import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { encodeGrayJpeg } from "../_kit/jpeg";
import { MM, paperSize, toPoints } from "../_kit/paper";
import { buildCardSheet } from "./logic";
import { CARDS, mostCopies, placeCards, type CardOptions } from "./plan";
import { findView, isUsable, straighten, type Corners } from "./warp";

const usual: CardOptions = {
  paper: paperSize("a4"),
  card: toPoints(CARDS[0]),
  sides: 2,
  beside: false,
  copies: 1,
  gap: 10 * MM,
  margin: 10 * MM,
};

const TILTED: Corners = [
  { x: 0.1, y: 0.2 },
  { x: 0.8, y: 0.1 },
  { x: 0.9, y: 0.9 },
  { x: 0.2, y: 0.7 },
];

describe("placeCards", () => {
  it("keeps the exact size of a card, front above back", () => {
    const [front, back] = placeCards(usual);
    expect(front.width / MM).toBeCloseTo(85.6);
    expect(front.x).toBeCloseTo(back.x);
    expect(front.y).toBeGreaterThan(back.y + back.height);
    // Both together sit in the middle of the sheet.
    expect((front.y + front.height + back.y) / 2).toBeCloseTo(
      usual.paper.height / 2,
    );
  });

  it("places as many copies as fit", () => {
    expect(mostCopies(usual)).toBe(4);
    expect(mostCopies({ ...usual, beside: true })).toBe(4);
    const boxes = placeCards({ ...usual, copies: 99 });
    expect(boxes).toHaveLength(8);
    for (const { x, y, width, height } of boxes) {
      expect(x).toBeGreaterThan(0);
      expect(y).toBeGreaterThan(0);
      expect(x + width).toBeLessThan(usual.paper.width);
      expect(y + height).toBeLessThan(usual.paper.height);
    }
  });
});

describe("straighten", () => {
  it("maps the corners of the card to the corners of the picture", () => {
    const view = findView(TILTED);
    for (const [index, [u, v]] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ].entries()) {
      expect(view(u, v).x).toBeCloseTo(TILTED[index].x);
      expect(view(u, v).y).toBeCloseTo(TILTED[index].y);
    }
  });

  it("cuts out what is inside the corners", () => {
    const [width, height] = [100, 100];
    const data = new Uint8ClampedArray(width * height * 4).fill(255);
    for (let y = 40; y < 60; y += 1)
      data.fill(0, (y * width + 40) * 4, (y * width + 60) * 4);
    const corners: Corners = [
      { x: 0.4, y: 0.4 },
      { x: 0.6, y: 0.4 },
      { x: 0.6, y: 0.6 },
      { x: 0.4, y: 0.6 },
    ];
    const made = straighten({ data, width, height }, corners, [10, 10]);
    expect(made[(5 * 10 + 5) * 4]).toBe(0);
    expect(made[3]).toBe(255);
  });

  it("refuses corners that cross", () => {
    const [a, b, c, d] = TILTED;
    expect(isUsable(TILTED)).toBe(true);
    expect(isUsable([b, a, c, d])).toBe(false);
  });
});

it("writes one page with both sides", async () => {
  const jpeg = encodeGrayJpeg(new Uint8Array(64).fill(90), 8, 8, 0.8);
  const [{ data }] = await buildCardSheet({
    paper: usual.paper,
    pictures: [jpeg, jpeg],
    boxes: placeCards(usual),
    outline: true,
    name: "card.pdf",
  });
  const made = await openDocument({ file: new Blob([data]) });
  expect(made.getPageCount()).toBe(1);
  expect(made.getPage(0).getWidth()).toBeCloseTo(595.28, 1);
});
