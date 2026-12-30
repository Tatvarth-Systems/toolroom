import { describe, expect, it } from "vitest";

import {
  mapLink,
  readPosition,
  writeDdm,
  writeDecimal,
  writeDms,
  writeUtm,
} from "./coordinates";

/** Reads a text that must hold a position. */
const read = (text: string, order?: "latitude" | "longitude") => {
  const result = readPosition(text, order);
  if (result.error !== undefined) throw new Error(`${text}: ${result.error}`);
  return result;
};

describe("reading positions", () => {
  it("understands the usual ways of writing one place", () => {
    for (const text of [
      "28.61389, 77.20900",
      "28.61389 77.20900",
      "28.61389\t77.20900",
      "28.61389;77.20900",
      "28.61389° N, 77.20900° E",
      "N 28.61389 E 77.20900",
      "N28.61389,E77.20900",
      "Lat: 28.61389, Long: 77.20900",
      "77.20900 E, 28.61389 N",
      "28°36'50\"N 77°12'32.4\"E",
      "28° 36′ 50″ N, 77° 12′ 32.4″ E",
      "28 36 50 N 77 12 32.4 E",
      "28-36-50 N, 77-12-32.4 E",
      "28 36 50, 77 12 32.4",
      "28º36’50”N 77º12’32.4”E",
      "28 deg 36 min 50 sec North, 77 deg 12 min 32.4 sec East",
      "28° 36.8334' N, 77° 12.54' E",
      "43R 715980.0 3167203.7",
      "43 R 715980 mE 3167203.7 mN",
      "https://www.google.com/maps/@28.61389,77.20900,17z",
      "https://www.google.com/maps/place/X/@28.5,77.1,17z/data=!3m1!4b1!4m5!3m4!1s0x0!8m2!3d28.61389!4d77.209",
      "https://maps.google.com/?q=28.61389,77.20900",
    ]) {
      const { position } = read(text);
      expect(position.latitude, text).toBeCloseTo(28.61389, 4);
      expect(position.longitude, text).toBeCloseTo(77.209, 4);
    }
  });

  it("reads south and west, and minus signs of any kind", () => {
    expect(read("33.8688 S 151.2093 E").position.latitude).toBe(-33.8688);
    expect(read("−33.8688, −70.5").position).toEqual({
      latitude: -33.8688,
      longitude: -70.5,
    });
    expect(read("0°30'00\"S 0°30'00\"W").position).toEqual({
      latitude: -0.5,
      longitude: -0.5,
    });
    expect(read("-0 30 0, 10 0 0").position.latitude).toBe(-0.5);
  });

  it("swaps or doubts numbers in the wrong order", () => {
    const swapped = read("151.2093, -33.8688");
    expect(swapped.position.latitude).toBe(-33.8688);
    expect(swapped.note).toContain("swapped");
    expect(read("77.209, 28.6139").note).toContain("India");
    expect(read("77.209, 28.6139", "longitude").position.latitude).toBe(
      28.6139,
    );
  });

  it("tells the S of a band from the S of south", () => {
    const srinagar = read("43S 481299.459 3771455.069");
    expect(srinagar.position.latitude).toBeCloseTo(34.0837, 5);
    expect(srinagar.note).toContain("band");
    const sydney = read("56S 334368.634 6250948.345");
    expect(sydney.position.latitude).toBeCloseTo(-33.8688, 5);
    expect(read("56H 334368.634 6250948.345").note).toBeUndefined();
  });

  it("explains what is wrong", () => {
    for (const text of [
      "",
      "28.6",
      "hello",
      "28.6 N, 77.2 N",
      "95, 95",
      "28 75 10 N, 77 12 32 E",
      "28.5 30 N, 77 12 E",
      "12, 34, 56",
      "61R 500000 3000000",
      "https://maps.app.goo.gl/abc",
      "-28.6 S, 77.2 E",
    ])
      expect(readPosition(text).error, text).toBeTruthy();
  });
});

describe("writing positions", () => {
  const delhi = { latitude: 28.6139, longitude: 77.209 };

  it("in every form", () => {
    expect(writeDecimal(delhi)).toBe("28.613900, 77.209000");
    expect(writeDms(delhi)).toBe("28° 36' 50.04\" N, 77° 12' 32.40\" E");
    expect(writeDdm(delhi)).toBe("28° 36.8340' N, 77° 12.5400' E");
    expect(writeUtm(delhi)).toBe("43R 715980.3 3167204.8");
    expect(writeUtm({ latitude: 89, longitude: 0 })).toBe("");
    expect(mapLink(delhi)).toBe(
      "https://www.google.com/maps/search/?api=1&query=28.613900%2C77.209000",
    );
  });

  it("carries 60 seconds over and never writes minus zero", () => {
    const almost = { latitude: 27.9999999, longitude: -0.00000001 };
    expect(writeDms(almost)).toBe("28° 00' 00.00\" N, 0° 00' 00.00\" E");
    expect(writeDecimal(almost)).toBe("28.000000, 0.000000");
  });

  it("can be read again", () => {
    for (const write of [writeDecimal, writeDms, writeDdm, writeUtm]) {
      const back = read(write(delhi)).position;
      expect(back.latitude).toBeCloseTo(delhi.latitude, 5);
      expect(back.longitude).toBeCloseTo(delhi.longitude, 5);
    }
  });
});
