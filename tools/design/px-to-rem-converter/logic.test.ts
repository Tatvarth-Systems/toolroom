import { describe, expect, it } from "vitest";

import { convertCss, toPx, toRem, type ConvertOptions } from "./logic";

const options: ConvertOptions = {
  direction: "px-to-rem",
  root: 16,
  keep: 1,
  media: false,
};

/** Converts with the usual options and returns only the code. */
const convert = (css: string, part: Partial<ConvertOptions> = {}): string =>
  convertCss(css, { ...options, ...part }).css;

describe("single values", () => {
  it("converts both ways", () => {
    expect(toRem(24, 16)).toBe(1.5);
    expect(toRem(13, 16)).toBe(0.8125);
    expect(toRem(16, 10)).toBe(1.6);
    expect(toPx(0.8125, 16)).toBe(13);
  });
});

describe("convertCss", () => {
  it("converts lengths of every form", () => {
    expect(convert("margin: -8px +4PX .5px; width: calc(100% - 24px)")).toBe(
      "margin: -0.5rem 0.25rem .5px; width: calc(100% - 1.5rem)",
    );
    expect(convertCss("padding:16px 32px", options).count).toBe(2);
  });

  it("leaves hairlines and zeros alone", () => {
    expect(convert("border: 1px solid; margin: 0px")).toBe(
      "border: 1px solid; margin: 0px",
    );
    expect(convert("border: 1px solid", { keep: 0 })).toBe(
      "border: 0.0625rem solid",
    );
  });

  it("doesn't touch names, comments, strings and addresses", () => {
    const css = `/* 16px */ .p-16px { --gap-16px: 1em; content: "16px"; background: url(a-16px.png) url(img 20px.png) }`;
    expect(convert(css)).toBe(css);
    expect(convert("/* never closed 16px")).toBe("/* never closed 16px");
  });

  it("doesn't touch Sass comments and escaped class names", () => {
    expect(convert("// keep 24px\na { top: 24px } // 8px")).toBe(
      "// keep 24px\na { top: 1.5rem } // 8px",
    );
    expect(convert(String.raw`.w-\[16px\]{width:16px}.a\:16px{top:.5px}`)).toBe(
      String.raw`.w-\[16px\]{width:1rem}.a\:16px{top:.5px}`,
    );
  });

  it("treats media queries separately", () => {
    const css = "@media (min-width: 768px) { a { width: 20px } }";
    expect(convert(css, { root: 10 })).toBe(
      "@media (min-width: 768px) { a { width: 2rem } }",
    );
    expect(convert(css, { root: 10, media: true })).toBe(
      "@media (min-width: 48rem) { a { width: 2rem } }",
    );
  });

  it("goes back to pixels", () => {
    expect(
      convert("font: 1.125rem/1.5 a; gap: 2em 1px", { direction: "rem-to-px" }),
    ).toBe("font: 18px/1.5 a; gap: 2em 1px");
  });

  it("copes with long input", () => {
    expect(convertCss("a{margin:16px}".repeat(20_000), options).count).toBe(
      20_000,
    );
  });
});
