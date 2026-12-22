import { expect, it } from "vitest";

import { groupFields, isPrivate, mapLink } from "./logic";

it("links to the right spot on the map", () => {
  expect(mapLink({ latitude: 18.5201, longitude: -73.8567 })).toBe(
    "https://www.openstreetmap.org/?mlat=18.520100&mlon=-73.856700#map=16/18.520100/-73.856700",
  );
});

it("groups fields and keeps labels unique", () => {
  expect(
    groupFields([
      { group: "Camera", label: "Make", value: "A" },
      { group: "Text notes", label: "Comment", value: "one" },
      { group: "Text notes", label: "Comment", value: "two" },
    ]),
  ).toEqual([
    { name: "Camera", items: [{ label: "Make", value: "A" }] },
    {
      name: "Text notes",
      items: [
        { label: "Comment", value: "one" },
        { label: "Comment (2)", value: "two" },
      ],
    },
  ]);
});

it("treats places and people as private, software as trivia", () => {
  expect(isPrivate("location")).toBe(true);
  expect(isPrivate("software")).toBe(false);
});
