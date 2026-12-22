import { contrastRatio, parseColor, type Color } from "@/lib/color";

import { fade, px } from "../_kit/css";

export type Glass = {
  tint: string;
  /** How solid the tint is, from 0 to 100. */
  opacity: number;
  blur: number;
  /** In percent, where 100 leaves colors as they are. */
  saturation: number;
  /** Opacity of the bright edge, from 0 to 100. */
  edge: number;
  radius: number;
  /** Opacity of the shadow, from 0 to 100. */
  shadow: number;
  text: string;
};

/** Contrast that WCAG AA asks of normal text. */
export const NEEDED = 4.5;

/** Returns the tint as it looks on top of a plain gray, from 0 (black) to 1 (white). */
const tintOver = ({ tint, opacity }: Glass, gray: number): Color => {
  const { r, g, b } = parseColor(tint)!;
  const part = opacity / 100;
  /** Blends one channel the way browsers do. */
  const blend = (channel: number) => channel * part + gray * (1 - part);
  return { r: blend(r), g: blend(g), b: blend(b), alpha: 1 };
};

/** Returns the lowest contrast the text can have, whatever lies behind the glass. */
export const worstContrast = (glass: Glass): number => {
  const text = parseColor(glass.text)!;
  const dark = tintOver(glass, 0);
  const light = tintOver(glass, 1);
  const black: Color = { r: 0, g: 0, b: 0, alpha: 1 };
  const [low, own, high] = [dark, text, light].map((color) =>
    contrastRatio(color, black),
  );
  // Somewhere between the two extremes is a background exactly as bright as the text.
  if (own >= low && own <= high) return 1;
  return Math.min(contrastRatio(text, dark), contrastRatio(text, light));
};

/** Returns the lowest tint opacity that keeps the text readable everywhere, or nothing when none does. */
export const safeOpacity = (glass: Glass): number | undefined => {
  for (let opacity = 0; opacity <= 100; opacity += 1)
    if (worstContrast({ ...glass, opacity }) >= NEEDED) return opacity;
  return undefined;
};

/** Returns the values shared by the preview and the code. */
export const glassParts = (glass: Glass) => ({
  background: fade(glass.tint, glass.opacity),
  filter: `blur(${glass.blur}px) saturate(${glass.saturation}%)`,
  border: `1px solid ${fade("#ffffff", glass.edge)}`,
  radius: px(glass.radius),
  shadow: glass.shadow ? `0 8px 32px ${fade("#000000", glass.shadow)}` : "none",
});

/** Writes the CSS to copy, if wanted with a solid version for people who turn transparency off. */
export const glassCss = (glass: Glass, solid: boolean): string => {
  const { background, filter, border, radius, shadow } = glassParts(glass);
  const main = `.glass {
  color: ${glass.text};
  background: ${background};
  -webkit-backdrop-filter: ${filter};
  backdrop-filter: ${filter};
  border: ${border};
  border-radius: ${radius};
  box-shadow: ${shadow};
}`;
  return solid
    ? `${main}

@media (prefers-reduced-transparency: reduce) {
  .glass {
    background: ${glass.tint};
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}`
    : main;
};
