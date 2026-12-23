import { describe, expect, it } from "vitest";

import { EXAMS, PASSPORTS } from "./photo-rules";

describe("photo rules", () => {
  it("have their own ids and an official source", () => {
    const all = [...EXAMS, ...PASSPORTS];
    expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
    for (const { source } of all)
      expect(new URL(source.url).hostname).toMatch(
        /\.(gov\.in|nic\.in|ac\.in|ibps\.in|gov\.uk|gov\.au|gov|bund\.de)$/,
      );
  });

  it("leave room between the smallest and largest file", () => {
    for (const { files } of EXAMS)
      for (const { least, most } of files) expect(most).toBeGreaterThan(least);
  });

  it("stay inside the pixels that the sources allow", () => {
    /** Finds one file of an exam. */
    const file = (id: string, kind: string) =>
      EXAMS.find((exam) => exam.id === id)!.files.find(
        (one) => one.kind === kind,
      )!;
    const photo = file("gate", "photo");
    expect(photo.width).toBeLessThanOrEqual(530);
    expect(photo.height).toBeLessThanOrEqual(690);
    expect(photo.width / photo.height).toBeGreaterThan(0.66);
    expect(photo.width / photo.height).toBeLessThan(0.89);
    const sign = file("gate", "signature");
    expect(sign.width / sign.height).toBeGreaterThan(2.75);
    expect(sign.width / sign.height).toBeLessThan(3.75);
    for (const side of [
      file("upsc", "signature").width,
      file("upsc", "signature").height,
    ]) {
      expect(side).toBeGreaterThanOrEqual(350);
      expect(side).toBeLessThanOrEqual(500);
    }
  });

  it("give a digital photo the shape of the print", () => {
    for (const { print, digital, head } of PASSPORTS) {
      expect(digital.width / digital.height).toBeCloseTo(
        print.width / print.height,
        2,
      );
      expect(head[0]).toBeLessThan(head[1]);
    }
  });
});
