import { describe, expect, it } from "vitest";

import { resizeSvg, svgSize, withNamespaces } from "./svg";

const NS = 'xmlns="http://www.w3.org/2000/svg"';

describe("svgSize", () => {
  it("reads sizes with and without units", () => {
    expect(svgSize('<svg width="24" height="12px"/>')).toEqual({
      width: 24,
      height: 12,
    });
    expect(svgSize("<svg width='1in' height='72pt'></svg>")).toEqual({
      width: 96,
      height: 96,
    });
  });

  it("falls back to the viewBox", () => {
    expect(svgSize('<svg viewBox="0 0 48 24"/>')).toEqual({
      width: 48,
      height: 24,
    });
    expect(svgSize('<svg width="100" viewBox="0,0,48,24"/>')).toEqual({
      width: 100,
      height: 50,
    });
    expect(
      svgSize('<svg width="100%" height="100%" viewBox="0 0 10 20"/>'),
    ).toEqual({ width: 10, height: 20 });
    expect(svgSize("<svg></svg>")).toEqual({ width: 300, height: 150 });
  });

  it("isn't confused by other attributes or by what comes first", () => {
    expect(
      svgSize(
        '\uFEFF<?xml version="1.0"?>\n<!-- a > b --><!DOCTYPE svg [<!ENTITY a "b">]>\n<svg stroke-width="3" data-x=">" width="7" height="8">',
      ),
    ).toEqual({ width: 7, height: 8 });
  });

  it("refuses other text", () => {
    expect(svgSize("hello")).toBeUndefined();
    expect(svgSize("<div><svg/></div>")).toBeUndefined();
    expect(svgSize("<svgx>")).toBeUndefined();
  });
});

describe("withNamespaces", () => {
  it("adds only what is missing", () => {
    expect(withNamespaces("<svg><path/></svg>")).toBe(
      `<svg ${NS}><path/></svg>`,
    );
    expect(withNamespaces(`<svg ${NS}/>`)).toBe(`<svg ${NS}/>`);
    expect(withNamespaces(`<svg ${NS}><use xlink:href="#a"/></svg>`)).toContain(
      "xmlns:xlink=",
    );
  });
});

describe("resizeSvg", () => {
  it("replaces the size and keeps the drawing whole", () => {
    expect(
      resizeSvg(`<svg ${NS} width="10" height="5" stroke-width="2"/>`, {
        width: 40,
        height: 20,
      }),
    ).toBe(
      `<svg width="40" height="20" viewBox="0 0 10 5" ${NS} stroke-width="2"/>`,
    );
    expect(
      resizeSvg(`<svg ${NS} viewBox="1 1 9 9"></svg>`, {
        width: 18,
        height: 18,
      }),
    ).toBe(`<svg width="18" height="18" ${NS} viewBox="1 1 9 9"></svg>`);
  });
});
