import { expect, it } from "vitest";

import { uniqueNames } from "./logic";

it("never gives a name twice", () => {
  expect(uniqueNames(["film", "Film", "film-2", "other"], "srt")).toEqual([
    "film.srt",
    "Film-2.srt",
    "film-2-2.srt",
    "other.srt",
  ]);
});
