import { describe, expect, it } from "vitest";

import { contrastRatio, parseColor } from "@/lib/color";

import {
  buttonContrast,
  buttonCss,
  buttonHeight,
  buttonHtml,
  ringColor,
  type ButtonStyle,
} from "./logic";

const STYLE: ButtonStyle = {
  fill: "solid",
  color: "#0f766e",
  second: "#1d4ed8",
  text: "#ffffff",
  border: 0,
  borderColor: "#1c1917",
  radius: 10,
  paddingX: 24,
  paddingY: 12,
  fontSize: 16,
  weight: 600,
  shadow: "none",
  lift: false,
};

/** Returns the lines of one rule. */
const ruleOf = (css: string, selector: string) =>
  css.split("\n\n").find((part) => part.startsWith(`${selector} {`)) ?? "";

describe("buttonCss", () => {
  it("writes every state", () => {
    const css = buttonCss(STYLE);
    for (const state of [
      "",
      ":hover",
      ":active",
      ":focus-visible",
      ":disabled",
    ])
      expect(ruleOf(css, `.button${state}`)).not.toBe("");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).not.toMatch(/undefined|false|NaN/);
  });

  it("never lowers the contrast under the pointer", () => {
    for (const [color, text] of [
      ["#0f766e", "#ffffff"],
      ["#ffd23f", "#1c1917"],
      ["#8a8a8a", "#000000"],
    ]) {
      const hover = ruleOf(
        buttonCss({ ...STYLE, color, text }),
        ".button:hover",
      );
      const changed = parseColor(hover.match(/#\w{6}/)![0])!;
      expect(contrastRatio(changed, parseColor(text)!)).toBeGreaterThanOrEqual(
        contrastRatio(parseColor(color)!, parseColor(text)!),
      );
    }
  });

  it("never lowers the contrast of a gradient under the pointer", () => {
    const style: ButtonStyle = {
      ...STYLE,
      fill: "gradient",
      color: "#7c3aed",
      second: "#d80c3e",
    };
    const [color, second] = ruleOf(buttonCss(style), ".button:hover").match(
      /#\w{6}/g,
    )!;
    expect(buttonContrast({ ...style, color, second })).toBeGreaterThan(
      buttonContrast(style),
    );
  });

  it("pushes the button exactly onto its hard shadow", () => {
    const css = buttonCss({ ...STYLE, shadow: "hard", border: 3 });
    expect(ruleOf(css, ".button")).toContain("5px 5px 0 #1c1917");
    expect(ruleOf(css, ".button:active")).toContain("translate(5px, 5px)");
  });

  it("fills an outline under the pointer and always draws its line", () => {
    const css = buttonCss({ ...STYLE, fill: "outline" });
    expect(ruleOf(css, ".button")).toContain("border: 1px solid #0f766e");
    expect(ruleOf(css, ".button:hover")).toContain("background: #0f766e");
  });
});

describe("button checks", () => {
  it("measures height and contrast", () => {
    expect(buttonHeight(STYLE)).toBe(44);
    expect(buttonHeight({ ...STYLE, fill: "outline" })).toBe(46);
    expect(buttonContrast(STYLE)).toBeCloseTo(5.47, 2);
    expect(
      buttonContrast({ ...STYLE, fill: "gradient", second: "#ffffff" }),
    ).toBe(1);
  });

  it("measures a gradient along its whole length", () => {
    expect(
      buttonContrast({
        ...STYLE,
        fill: "gradient",
        color: "#07a050",
        second: "#fe01ec",
        text: "#000000",
      }),
    ).toBeCloseTo(3.64, 1);
  });

  it("finds a ring that is visible on white", () => {
    for (const color of ["#ffffff", "#ffd23f", "#0f766e"])
      expect(
        contrastRatio(parseColor(ringColor(color))!, parseColor("#ffffff")!),
      ).toBeGreaterThanOrEqual(3);
    expect(ringColor("#0f766e")).toBe("#0f766e");
  });

  it("escapes the label", () => {
    expect(buttonHtml("A & <b>")).toContain(">A &amp; &lt;b&gt;<");
  });
});
