import {
  contrastRatio,
  luminance,
  parseColor,
  readableOn,
  round,
  type Color,
} from "@/lib/color";

import { fade, px } from "../_kit/css";
import { shade } from "../_kit/shade";

export type Fill = "solid" | "gradient" | "outline";
export type Shadow = "none" | "soft" | "hard" | "edge";

export type ButtonStyle = {
  fill: Fill;
  color: string;
  /** Second color of a gradient. */
  second: string;
  text: string;
  border: number;
  borderColor: string;
  radius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
  weight: number;
  shadow: Shadow;
  /** Lifts the button a little under the pointer. */
  lift: boolean;
};

const LINE_HEIGHT = 1.25;
/** Length of a hard shadow and of the side of a raised button, in pixels. */
const DEPTH = 5;
const WHITE = parseColor("#ffffff")!;

/** Returns the width of the border. An outline always has one. */
const borderWidth = ({ fill, border }: ButtonStyle): number =>
  fill === "outline" ? Math.max(1, border) : border;

/** Returns the height of the finished button in pixels. */
export const buttonHeight = (style: ButtonStyle): number =>
  round(
    style.fontSize * LINE_HEIGHT + 2 * (style.paddingY + borderWidth(style)),
    1,
  );

/** Changes a color under the pointer, always away from the text so that contrast only grows. */
const hovered = (color: string, text: string): string =>
  shade(
    color,
    luminance(parseColor(text)!) > luminance(parseColor(color)!) ? -0.07 : 0.07,
  );

/** How many points between the two colors of a gradient are measured. */
const GRADIENT_POINTS = 32;

/** Returns the lowest contrast between a text and any part of a gradient, whose middle can be worse than both ends. */
const gradientContrast = (first: Color, second: Color, text: Color): number => {
  let lowest = Infinity;
  for (let point = 0; point <= GRADIENT_POINTS; point += 1) {
    const share = point / GRADIENT_POINTS;
    const [r, g, b] = (["r", "g", "b"] as const).map(
      (channel) => first[channel] + (second[channel] - first[channel]) * share,
    );
    lowest = Math.min(lowest, contrastRatio(text, { r, g, b, alpha: 1 }));
  }
  return lowest;
};

/** Returns the lowest contrast between text and button, at rest and under the pointer. An outline is measured on a white page. */
export const buttonContrast = (style: ButtonStyle): number => {
  const color = parseColor(style.color)!;
  const text = parseColor(style.text)!;
  if (style.fill === "outline")
    return Math.min(
      contrastRatio(color, WHITE),
      contrastRatio(color, parseColor(readableOn(color))!),
    );
  return style.fill === "gradient"
    ? gradientContrast(color, parseColor(style.second)!, text)
    : contrastRatio(text, color);
};

/** Darkens a color until a ring in it can be seen on a white page. */
export const ringColor = (hex: string): string => {
  let ring = hex;
  for (
    let by = -0.02;
    contrastRatio(parseColor(ring)!, WHITE) < 3 && by > -1;
    by -= 0.02
  )
    ring = shade(hex, by);
  return ring;
};

/** Writes one rule. */
const rule = (selector: string, lines: readonly (string | false)[]): string =>
  `${selector} {\n${lines
    .filter(Boolean)
    .map((line) => `  ${line};`)
    .join("\n")}\n}`;

/** Writes the shadow in its three states: at rest, lifted and pressed. */
const shadowStates = (style: ButtonStyle) => {
  const side = shade(style.color, -0.16);
  const hard = style.border ? style.borderColor : side;
  switch (style.shadow) {
    case "none":
      return { rest: "", lifted: "", pressed: "" };
    case "soft":
      return {
        rest: `0 4px 14px ${fade(style.color, 35)}`,
        lifted: `0 8px 22px ${fade(style.color, 40)}`,
        pressed: `0 2px 6px ${fade(style.color, 35)}`,
      };
    case "hard":
      return {
        rest: `${DEPTH}px ${DEPTH}px 0 ${hard}`,
        lifted: `${DEPTH + 2}px ${DEPTH + 2}px 0 ${hard}`,
        pressed: `0 0 0 ${hard}`,
      };
    case "edge":
      return {
        rest: `0 ${DEPTH}px 0 ${side}`,
        lifted: `0 ${DEPTH + 2}px 0 ${side}`,
        pressed: `0 0 0 ${side}`,
      };
  }
};

/** Writes the CSS for every state of the button. */
export const buttonCss = (style: ButtonStyle, selector = ".button"): string => {
  const { fill, color, text, shadow } = style;
  const outline = fill === "outline";
  const { rest, lifted, pressed } = shadowStates(style);
  const border = borderWidth(style);
  const background = {
    solid: color,
    gradient: `linear-gradient(135deg, ${color}, ${style.second})`,
    outline: "transparent",
  }[fill];
  const up = shadow === "hard" ? "translate(-2px, -2px)" : "translateY(-2px)";
  const down = {
    none: "translateY(1px)",
    soft: "translateY(1px)",
    hard: `translate(${DEPTH}px, ${DEPTH}px)`,
    edge: `translateY(${DEPTH}px)`,
  }[shadow];

  return [
    rule(selector, [
      "display: inline-block",
      `padding: ${px(style.paddingY)} ${px(style.paddingX)}`,
      "font-family: inherit",
      `font-size: ${px(style.fontSize)}`,
      `font-weight: ${style.weight}`,
      `line-height: ${LINE_HEIGHT}`,
      `color: ${outline ? color : text}`,
      `background: ${background}`,
      border
        ? `border: ${px(border)} solid ${outline ? color : style.borderColor}`
        : "border: none",
      `border-radius: ${px(style.radius)}`,
      Boolean(rest) && `box-shadow: ${rest}`,
      "cursor: pointer",
      "transition: 0.15s ease-out",
      "transition-property: background-color, color, transform, box-shadow",
    ]),
    rule(`${selector}:hover`, [
      fill === "solid" && `background: ${hovered(color, text)}`,
      fill === "gradient" &&
        `background: linear-gradient(135deg, ${hovered(color, text)}, ${hovered(style.second, text)})`,
      outline && `color: ${readableOn(parseColor(color)!)}`,
      outline && `background: ${color}`,
      style.lift && `transform: ${up}`,
      style.lift && Boolean(lifted) && `box-shadow: ${lifted}`,
    ]),
    rule(`${selector}:active`, [
      `transform: ${down}`,
      Boolean(pressed) && `box-shadow: ${pressed}`,
    ]),
    rule(`${selector}:focus-visible`, [
      `outline: 3px solid ${ringColor(color)}`,
      "outline-offset: 3px",
    ]),
    rule(`${selector}:disabled`, ["opacity: 0.5", "pointer-events: none"]),
    `@media (prefers-reduced-motion: reduce) {\n  ${selector} {\n    transition: none;\n  }\n}`,
  ].join("\n\n");
};

/** Writes the HTML that belongs to the CSS. */
export const buttonHtml = (label: string): string =>
  `<button type="button" class="button">${label
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")}</button>`;
