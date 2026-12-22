import {
  contrastRatio,
  fromOklch,
  luminance,
  parseColor,
  toHex,
  toOklch,
} from "@/lib/color";

import { px } from "../_kit/css";

export type Surface = "raised" | "domed" | "hollow" | "pressed";
export type Light = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export type Soft = {
  color: string;
  surface: Surface;
  light: Light;
  distance: number;
  blur: number;
  /** From 1 to 100. */
  strength: number;
  radius: number;
};

/** Direction in which the shadow falls, and the angle of a gradient that runs away from the light. */
const DIRECTIONS: Record<Light, { x: number; y: number; angle: number }> = {
  "top-left": { x: 1, y: 1, angle: 135 },
  "top-right": { x: -1, y: 1, angle: 225 },
  "bottom-right": { x: -1, y: -1, angle: 315 },
  "bottom-left": { x: 1, y: -1, angle: 45 },
};

/** Contrast that WCAG asks of the edges of buttons and fields. */
const EDGE_CONTRAST = 3;

/** Makes a color lighter or darker without changing its hue. */
const shift = (hex: string, by: number): string => {
  const base = toOklch(parseColor(hex)!);
  return toHex(fromOklch({ ...base, l: base.l + by }));
};

/** Returns the highlight and the shadow that belong to a color. */
export const softShades = ({
  color,
  strength,
}: Pick<Soft, "color" | "strength">): { light: string; dark: string } => ({
  light: shift(color, (strength / 100) * 0.2),
  dark: shift(color, (strength / 100) * -0.35),
});

/** Tells whether a color leaves room for both the highlight and the shadow. */
export const roomFor = (color: string): "ok" | "too light" | "too dark" => {
  const { l } = toOklch(parseColor(color)!);
  if (l > 0.97) return "too light";
  return l < 0.2 ? "too dark" : "ok";
};

/** Returns a line color that stands out enough from the surface to mark a control. */
export const edgeColor = (color: string): string => {
  const base = parseColor(color)!;
  const step = luminance(base) > 0.18 ? -0.01 : 0.01;
  for (let by = step; Math.abs(by) <= 1; by += step) {
    const edge = shift(color, by);
    if (contrastRatio(parseColor(edge)!, base) >= EDGE_CONTRAST) return edge;
  }
  return step < 0 ? "#000000" : "#ffffff";
};

/** Returns the values shared by the preview and the code. */
export const softParts = (soft: Soft) => {
  const { x, y, angle } = DIRECTIONS[soft.light];
  const { light, dark } = softShades(soft);
  const inset = soft.surface === "pressed" ? "inset " : "";
  const bend = (soft.strength / 100) * 0.1;
  const slope = [shift(soft.color, bend), shift(soft.color, -bend)];
  if (soft.surface === "hollow") slope.reverse();
  return {
    background:
      soft.surface === "domed" || soft.surface === "hollow"
        ? `linear-gradient(${angle}deg, ${slope.join(", ")})`
        : soft.color,
    radius: px(soft.radius),
    shadows: [
      `${inset}${px(x * soft.distance)} ${px(y * soft.distance)} ${px(soft.blur)} ${dark}`,
      `${inset}${px(-x * soft.distance)} ${px(-y * soft.distance)} ${px(soft.blur)} ${light}`,
    ],
  };
};

/** Writes the CSS to copy, if wanted with a line around the shape. */
export const softCss = (soft: Soft, edge: boolean): string => {
  const { background, radius, shadows } = softParts(soft);
  return `/* The page needs the same color: background: ${soft.color}; */
.soft {
  background: ${background};
${edge ? `  border: 1px solid ${edgeColor(soft.color)};\n` : ""}  border-radius: ${radius};
  box-shadow:
    ${shadows.join(",\n    ")};
}`;
};
