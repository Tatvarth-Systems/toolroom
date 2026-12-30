import { describe, expect, it } from "vitest";

import { convertShoe, sizeLabel, sizeList } from "./logic";

describe("shoe sizes", () => {
  it("agrees with Next's women's chart", () => {
    // UK, EU, US and foot length in centimetres.
    for (const [uk, eu, us, cm] of [
      [4, 37, 6, 22.9],
      [5, 38, 7, 23.7],
      [6, 39, 8, 24.6],
      [7, 41, 9, 25.4],
      [8, 42, 10, 26.3],
      [9, 43, 11, 27.1],
      [10, 44, 12, 27.9],
    ]) {
      const size = convertShoe("women", "uk", uk);
      expect([size.eu, size.us]).toEqual([eu, us]);
      expect(Math.abs(size.length / 10 - cm)).toBeLessThan(0.1);
    }
  });
  it("stays within one EU size of Nike's men's chart", () => {
    for (const [us, uk, eu] of [
      [8, 7, 41],
      [9, 8, 42.5],
      [10, 9, 44],
      [11, 10, 45],
      [12, 11, 46],
      [13, 12, 47.5],
    ]) {
      const size = convertShoe("men", "us", us);
      expect(size.uk).toBe(uk);
      expect(Math.abs(size.eu - eu)).toBeLessThanOrEqual(1);
    }
  });
  it("agrees with Nike's children's chart to half a size", () => {
    // US on the continuous scale, UK, EU.
    for (const [us, uk, eu] of [
      [-5, 7.5, 25],
      [-3, 9.5, 27],
      [-1, 11.5, 29.5],
      [1.5, 1, 33],
      [3, 2.5, 35],
    ]) {
      const size = convertShoe("child", "us", us);
      expect(size.uk < 1 ? size.uk + 13 : size.uk).toBe(uk);
      expect(Math.abs(size.eu - eu)).toBeLessThanOrEqual(1);
    }
  });
  it("goes back from EU to the size it was sold as", () => {
    expect(convertShoe("women", "eu", 39).uk).toBe(6);
    expect(convertShoe("men", "eu", 42)).toMatchObject({ uk: 8, us: 9 });
    expect(convertShoe("men", "eu", 44).uk).toBe(10);
  });
  it("sizes a foot in centimetres and inches", () => {
    expect(convertShoe("men", "cm", 27)).toMatchObject({
      uk: 9,
      us: 10,
      eu: 43,
      japan: 27,
    });
    expect(convertShoe("women", "in", 9.5).uk).toBe(5.5);
  });
  it("offers women the sport brands' US number too", () => {
    expect(convertShoe("women", "uk", 5.5).usSport).toBe(8);
    expect(convertShoe("men", "uk", 8).usSport).toBeUndefined();
  });
  it("starts children's sizes again after 13.5", () => {
    expect(sizeLabel(-3, "uk", "child")).toBe("Child 10");
    expect(sizeLabel(0.5, "uk", "child")).toBe("Child 13.5");
    expect(sizeLabel(1, "us", "child")).toBe("1Y");
    expect(sizeLabel(-2.5, "us", "child")).toBe("10.5C");
    expect(sizeList("women", "us").slice(0, 2)).toEqual([4, 4.5]);
    expect(sizeList("men", "eu").at(-1)).toBe(50);
  });
});
