import { round } from "@/lib/color";

import { svgUrl } from "../_kit/draw-svg";

export type Pattern =
  | "dots"
  | "polka"
  | "grid"
  | "lines"
  | "stripes"
  | "checks"
  | "plus"
  | "zigzag"
  | "waves"
  | "triangles"
  | "honeycomb";

export type PatternSettings = {
  pattern: Pattern;
  /** Distance after which the pattern repeats, in pixels. */
  size: number;
  /** Width of lines or dots, in pixels. */
  weight: number;
  color: string;
  background: string;
  /** From 1 to 100. */
  opacity: number;
};

export const PATTERNS = [
  { value: "dots", label: "Dots" },
  { value: "polka", label: "Polka dots" },
  { value: "grid", label: "Grid" },
  { value: "lines", label: "Lines" },
  { value: "stripes", label: "Diagonal stripes" },
  { value: "checks", label: "Checks" },
  { value: "plus", label: "Plus signs" },
  { value: "zigzag", label: "Zigzag" },
  { value: "waves", label: "Waves" },
  { value: "triangles", label: "Triangles" },
  { value: "honeycomb", label: "Honeycomb" },
] as const satisfies readonly { value: Pattern; label: string }[];

/** Patterns whose shapes fill the tile, so a line width means nothing. */
const SOLID: readonly Pattern[] = ["checks", "triangles"];

/** Tells whether the weight changes anything for a pattern. */
export const hasWeight = (pattern: Pattern): boolean =>
  !SOLID.includes(pattern);

/** Rounds a coordinate, so that the code stays short. */
const n = (value: number): number => round(value, 2);

type Tile = { width: number; height: number; body: string };

/** Draws the piece that repeats. Lines run past its edges, so that no seam shows. */
const tileOf = ({ pattern, size: s, weight, color }: PatternSettings): Tile => {
  const w = Math.min(weight, s);
  const fill = `fill="${color}"`;
  /** Draws a line without filling its inside. */
  const line = (path: string, width = w) =>
    `<path d="${path}" fill="none" stroke="${color}" stroke-width="${n(width)}"/>`;
  /** Draws one dot. */
  const dot = (x: number, y: number) =>
    `<circle cx="${n(x)}" cy="${n(y)}" r="${n(w / 2)}" ${fill}/>`;
  const square = { width: s, height: s };
  const half = s / 2;

  switch (pattern) {
    case "dots":
      return { ...square, body: dot(half, half) };
    case "polka":
      return { ...square, body: dot(s / 4, s / 4) + dot(s * 0.75, s * 0.75) };
    case "grid":
      return {
        ...square,
        body: `<path d="M0 0H${s}V${w}H${w}V${s}H0z" ${fill}/>`,
      };
    case "lines":
      return { ...square, body: `<path d="M0 0H${s}V${w}H0z" ${fill}/>` };
    case "stripes":
      return {
        ...square,
        body: line(
          `M${-half} ${half}L${half} ${-half}M0 ${s}L${s} 0M${half} ${s + half}L${s + half} ${half}`,
          Math.min(w, s / Math.SQRT2),
        ),
      };
    case "checks":
      return {
        ...square,
        body: `<path d="M0 0H${half}V${s}H${s}V${half}H0z" ${fill}/>`,
      };
    case "plus":
      return {
        ...square,
        body: line(
          `M${half} ${n(s / 4)}V${n(s * 0.75)}M${n(s / 4)} ${half}H${n(s * 0.75)}`,
        ),
      };
    case "zigzag": {
      const [top, low] = [n(s / 8), n((s * 3) / 8)];
      return {
        width: s,
        height: half,
        body: line(
          `M${-half} ${top}L0 ${low}L${half} ${top}L${s} ${low}L${s + half} ${top}`,
          Math.min(w, s / 5),
        ),
      };
    }
    case "waves": {
      const middle = n(s / 4);
      return {
        width: s,
        height: half,
        body: line(
          `M${-half} ${middle}Q${n(-s / 4)} ${n(s / 16)} 0 ${middle}T${half} ${middle}T${s} ${middle}T${s + half} ${middle}`,
          Math.min(w, s / 5),
        ),
      };
    }
    case "triangles":
      return {
        ...square,
        body: `<path d="M0 ${s}L${half} 0L${s} ${s}z" ${fill}/>`,
      };
    case "honeycomb": {
      const side = s / Math.sqrt(3);
      return {
        width: s,
        height: n(side * 3),
        body: line(
          `M0 ${n(side / 2)}L${half} 0L${s} ${n(side / 2)}V${n(side * 1.5)}L${half} ${n(side * 2)}L0 ${n(side * 1.5)}zM${half} ${n(side * 2)}V${n(side * 3)}`,
        ),
      };
    }
  }
};

/** Writes the opacity as an attribute, or nothing when the pattern is solid. */
const opacityPart = (opacity: number): string =>
  opacity < 100 ? ` opacity="${n(opacity / 100)}"` : "";

/** Writes the repeating piece as a small SVG file of its own. */
export const tileSvg = (settings: PatternSettings): string => {
  const { width, height, body } = tileOf(settings);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g${opacityPart(settings.opacity)}>${body}</g></svg>`;
};

/** Writes a whole area filled with the pattern as an SVG file. */
export const areaSvg = (
  settings: PatternSettings,
  width: number,
  height: number,
): string => {
  const tile = tileOf(settings);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
<defs><pattern id="p" width="${tile.width}" height="${tile.height}" patternUnits="userSpaceOnUse">${tile.body}</pattern></defs>
<rect width="100%" height="100%" fill="${settings.background}"/>
<rect width="100%" height="100%" fill="url(#p)"${opacityPart(settings.opacity)}/>
</svg>
`;
};

type Background = { image: string; size?: string };

/** Writes a pattern with CSS gradients alone, for the ones where that gives clean edges. */
const gradientOf = ({
  pattern,
  size,
  weight,
  color,
  opacity,
}: PatternSettings): Background | undefined => {
  const w = Math.min(weight, size);
  const alpha = Math.round((opacity / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  const ink = opacity < 100 ? `${color}${alpha}` : color;
  const square = `${size}px ${size}px`;
  switch (pattern) {
    case "dots":
      return {
        image: `radial-gradient(circle, ${ink} ${n(w / 2)}px, transparent ${n(w / 2 + 0.5)}px)`,
        size: square,
      };
    case "lines":
      return {
        image: `linear-gradient(${ink} ${w}px, transparent ${w}px)`,
        size: square,
      };
    case "stripes": {
      const gap = n(size / Math.SQRT2);
      // Both edges fade over half a pixel, because sharp slanted ones look jagged.
      return w < gap - 0.5
        ? {
            image: `repeating-linear-gradient(135deg, ${ink} 0 ${n(w - 0.5)}px, transparent ${w}px ${n(gap - 0.5)}px, ${ink} ${gap}px)`,
          }
        : { image: `linear-gradient(${ink}, ${ink})` };
    }
    case "checks":
      return {
        image: `repeating-conic-gradient(transparent 0 25%, ${ink} 0 50%)`,
        size: square,
      };
    case "grid":
      // Two crossing gradients would be darker where they meet if the color is see-through.
      return opacity < 100
        ? undefined
        : {
            image: `\n  linear-gradient(${ink} ${w}px, transparent ${w}px),\n  linear-gradient(90deg, ${ink} ${w}px, transparent ${w}px)`,
            size: square,
          };
    default:
      return undefined;
  }
};

/** Returns the CSS values of a pattern: gradients where they do the job, a tiny SVG otherwise. */
export const patternBackground = (settings: PatternSettings): Background =>
  gradientOf(settings) ?? { image: `url("${svgUrl(tileSvg(settings))}")` };

/** Writes the CSS to copy, from the same values as the preview. */
export const patternCss = (
  settings: PatternSettings,
): { css: string; usesSvg: boolean } => {
  const { image, size } = patternBackground(settings);
  return {
    css: [
      `background-color: ${settings.background};`,
      `background-image:${image.startsWith("\n") ? "" : " "}${image};`,
      ...(size ? [`background-size: ${size};`] : []),
    ].join("\n"),
    usesSvg: image.startsWith("url("),
  };
};
