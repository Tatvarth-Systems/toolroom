import { describe, expect, it } from "vitest";

import { LOADER_HTML, loaderCss, LOADERS, type LoaderSettings } from "./logic";

const BASE: LoaderSettings = {
  loader: "ring",
  color: "#0f766e",
  track: "#d6d3d1",
  size: 48,
  weight: 5,
  duration: 1,
};

describe("loaderCss", () => {
  it("writes complete rules for every loader and size", () => {
    for (const { value } of LOADERS)
      for (const size of [16, 48, 200]) {
        const css = loaderCss({ ...BASE, loader: value, size });
        expect(css).not.toMatch(/undefined|NaN|;;/);
        expect(css.split("{")).toHaveLength(css.split("}").length);
        expect(css).toContain("animation: loader-move 1s");
        expect(css).toContain("@keyframes loader-move");
      }
  });

  it("slows down for people who prefer less motion", () => {
    expect(loaderCss({ ...BASE, duration: 0.8 })).toContain(
      "animation-duration: 3.2s;",
    );
  });

  it("never draws a line thicker than half the loader", () => {
    expect(loaderCss({ ...BASE, size: 16, weight: 20 })).toContain(
      "border: 8px solid",
    );
  });

  it("can be renamed so that several fit on a page", () => {
    expect(loaderCss(BASE, "sample")).not.toContain("loader");
    expect(LOADER_HTML).toContain('class="loader"');
  });
});
