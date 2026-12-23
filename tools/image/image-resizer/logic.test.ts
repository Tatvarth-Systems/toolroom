import { describe, expect, it } from "vitest";

import { readOrder, toPixels, type Settings } from "./logic";

const settings: Settings = {
  mode: "pixels",
  width: "800",
  height: "",
  percent: "50",
  unit: "cm",
  dpi: "300",
  fit: "inside",
  enlarge: false,
};

describe("readOrder", () => {
  it("reads pixels, with one side left open", () => {
    expect(readOrder(settings).resize).toEqual({
      by: "box",
      width: 800,
      height: undefined,
      fit: "inside",
      enlarge: false,
    });
    expect(readOrder({ ...settings, width: "1,200" }).resize).toMatchObject({
      width: 1200,
    });
  });

  it("waits for a size and names wrong ones", () => {
    expect(readOrder({ ...settings, width: "" })).toEqual({
      errors: { width: undefined, height: undefined },
    });
    for (const width of ["0", "-5", "abc", "10.5", "99999"]) {
      const order = readOrder({ ...settings, width });
      expect(order.errors.width).toBeTruthy();
      expect(order.resize).toBeUndefined();
    }
  });

  it("reads percent", () => {
    const order = readOrder({ ...settings, mode: "percent" });
    expect(order.resize).toEqual({ by: "percent", percent: 50 });
    expect(
      readOrder({ ...settings, mode: "percent", percent: "0" }).errors.percent,
    ).toBeTruthy();
  });

  it("turns a print size into pixels and notes the dots per inch", () => {
    const order = readOrder({
      ...settings,
      mode: "print",
      width: "3.5",
      height: "4.5",
      fit: "fill",
    });
    expect(order).toMatchObject({
      dpi: 300,
      resize: { width: 413, height: 531, fit: "fill", enlarge: true },
    });
    expect(
      readOrder({ ...settings, mode: "print", dpi: "" }).errors.dpi,
    ).toBeTruthy();
  });
});

describe("toPixels", () => {
  it("knows its units", () => {
    expect(toPixels(1, "in", 300)).toBe(300);
    expect(toPixels(25.4, "mm", 300)).toBe(300);
    expect(toPixels(2.54, "cm", 72)).toBe(72);
  });
});
