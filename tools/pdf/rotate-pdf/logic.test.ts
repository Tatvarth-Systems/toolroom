import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { makeFile } from "../_kit/fixtures";
import { buildPages } from "../_kit/pages";
import { findSideways, turnPages } from "./logic";

describe("turnPages", () => {
  it("turns the chosen pages, or all of them", () => {
    expect(turnPages([0, 270, 90], new Set([1]), 90)).toEqual([0, 0, 90]);
    expect(turnPages([0, 270, 90], new Set(), -90)).toEqual([270, 180, 0]);
  });
});

describe("findSideways", () => {
  const tall = { width: 10, height: 20, turn: 0 };
  const wide = { width: 20, height: 10, turn: 0 };

  it("finds the few pages that differ from the rest", () => {
    expect(findSideways([tall, wide, tall, tall])).toEqual([1]);
    expect(findSideways([wide, wide, tall])).toEqual([2]);
  });

  it("finds none when there is no clear majority", () => {
    expect(findSideways([tall, wide])).toEqual([]);
    expect(findSideways([tall, tall])).toEqual([]);
  });
});

it("saves the turn in the file and adds up when done twice", async () => {
  let file = await makeFile({ pages: 2 });
  for (let round = 0; round < 2; round += 1) {
    const [{ data }] = await buildPages({
      source: { file },
      picks: [
        { source: 0, page: 0, turn: 270 },
        { source: 0, page: 1 },
      ],
      name: "x.pdf",
    });
    file = new Blob([data]);
  }
  const document = await openDocument({ file });
  expect(document.getPages().map((page) => page.getRotation().angle)).toEqual([
    180, 0,
  ]);
});
