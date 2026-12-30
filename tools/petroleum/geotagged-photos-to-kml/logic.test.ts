import { describe, expect, it } from "vitest";

import {
  photoInfo,
  photoPlaces,
  photoRows,
  sortPhotos,
  writeDirection,
} from "./logic";

const exif = {
  values: { Taken: "2026-03-09 17:45:10" },
  location: { latitude: 21.05, longitude: 78.9 },
  fields: [
    { group: "Location", label: "Height above sea level", value: "310.4 m" },
    { group: "Location", label: "Direction the camera faced", value: "92.3°" },
    { group: "Location", label: "Accuracy", value: "4.7 m" },
  ],
};

describe("photos", () => {
  const good = photoInfo("IMG_2.jpg", exif);
  const bare = photoInfo("IMG_10.jpg");

  it("give time, place, height and direction", () => {
    expect(good).toMatchObject({
      height: 310.4,
      direction: 92.3,
      accuracy: 4.7,
    });
    expect(photoRows([good])[1]).toEqual([
      "1",
      "IMG_2.jpg",
      "2026-03-09 17:45:10",
      "21.050000",
      "78.900000",
      "310",
      "92° E",
      "5",
    ]);
  });

  it("stay in the sheet without a location, but not on the map", () => {
    expect(photoRows([bare, good])).toHaveLength(3);
    const places = photoPlaces([bare, good]);
    expect(places).toHaveLength(1);
    // The number matches the row in the sheet.
    expect(places[0].name).toBe("2");
  });

  it("are put in order", () => {
    expect(sortPhotos([bare, good], "time")[0]).toBe(good);
    expect(sortPhotos([bare, good], "name")[0]).toBe(good);
  });

  it("name compass points", () => {
    expect(writeDirection(359.9)).toBe("0° N");
    expect(writeDirection(225)).toBe("225° SW");
    expect(writeDirection()).toBe("");
  });
});
