import {
  oklabToRgb,
  parseColor,
  round,
  toHex,
  toOklab,
  toOklch,
} from "@/lib/color";

export type Stop = { color: string; at: number };
export type Shape = "linear" | "radial" | "conic";
/** How colors are mixed between two stops. */
export type Mix = "srgb" | "oklab" | "oklch";
export type Gradient = {
  shape: Shape;
  angle: number;
  x: number;
  y: number;
  mix: Mix;
  stops: readonly Stop[];
};

export const MAX_STOPS = 8;

/** Returns the stops in the order they are painted. */
export const sortStops = (stops: readonly Stop[]): Stop[] =>
  [...stops].sort((a, b) => a.at - b.at);

/** Writes the gradient as a CSS value, mixing colors as asked or in plain sRGB for older browsers. */
export const gradientValue = (
  { shape, angle, x, y, mix, stops }: Gradient,
  plain = false,
): string => {
  const space = plain || mix === "srgb" ? "" : `in ${mix}`;
  const place = `at ${x}% ${y}%`;
  const start = {
    linear: `${angle}deg`,
    radial: `circle ${place}`,
    conic: `from ${angle}deg ${place}`,
  }[shape];
  const list = sortStops(stops)
    .map(({ color, at }) => `${color} ${at}%`)
    .join(", ");
  return `${shape}-gradient(${[start, space].filter(Boolean).join(" ")}, ${list})`;
};

/** Writes the CSS to copy. Mixing in OKLab gets a first line for browsers that don't know it. */
export const gradientCss = (gradient: Gradient): string => {
  const line = `background: ${gradientValue(gradient)};`;
  return gradient.mix === "srgb"
    ? line
    : `background: ${gradientValue(gradient, true)};\n${line}`;
};

/** Mixes two HEX colors; `share` is how much of the second one goes in. */
export const mixColors = (
  first: string,
  second: string,
  share: number,
  mix: Mix,
): string => {
  const [a, b] = [parseColor(first), parseColor(second)];
  if (!a || !b) return first;
  /** Finds the point between two numbers. */
  const between = (from: number, to: number) => from + (to - from) * share;
  if (mix === "srgb")
    return toHex({
      r: between(a.r, b.r),
      g: between(a.g, b.g),
      b: between(a.b, b.b),
      alpha: 1,
    });
  if (mix === "oklab") {
    const [x, y] = [toOklab(a), toOklab(b)];
    const [r, g, blue] = oklabToRgb([
      between(x[0], y[0]),
      between(x[1], y[1]),
      between(x[2], y[2]),
    ]);
    return toHex({ r, g, b: blue, alpha: 1 });
  }
  const [x, y] = [toOklch(a), toOklch(b)];
  // Greys have no hue of their own, so they borrow the other color's.
  const from = x.c ? x.h : y.h;
  const to = y.c ? y.h : x.h;
  // The shorter way around the color wheel, as CSS does by default.
  const turn = ((to - from + 540) % 360) - 180;
  const chroma = between(x.c, y.c);
  const hue = ((from + turn * share) * Math.PI) / 180;
  // Browsers cut off what a screen can't show channel by channel, so the file does the same.
  const [r, g, blue] = oklabToRgb([
    between(x.l, y.l),
    chroma * Math.cos(hue),
    chroma * Math.sin(hue),
  ]);
  return toHex({ r, g, b: blue, alpha: 1 });
};

const PIECES = 24;

/** Adds steps between the stops, since a canvas only mixes in sRGB. */
export const denseStops = ({ stops, mix }: Gradient): Stop[] => {
  const sorted = sortStops(stops);
  if (mix === "srgb") return sorted;
  return sorted.flatMap((stop, index) => {
    const next = sorted[index + 1];
    if (!next || next.at === stop.at) return [stop];
    return Array.from({ length: PIECES }, (_, piece) => ({
      color: mixColors(stop.color, next.color, piece / PIECES, mix),
      at: stop.at + ((next.at - stop.at) * piece) / PIECES,
    }));
  });
};

/** Adds a stop in the middle of the widest gap, in the color found there. */
export const addStop = (gradient: Gradient): Stop[] => {
  const sorted = sortStops(gradient.stops);
  let widest = 0;
  sorted.slice(1).forEach((stop, index) => {
    if (stop.at - sorted[index].at > sorted[widest + 1].at - sorted[widest].at)
      widest = index;
  });
  const [before, after] = [sorted[widest], sorted[widest + 1]];
  return [
    ...sorted.slice(0, widest + 1),
    {
      color: mixColors(before.color, after.color, 0.5, gradient.mix),
      at: Math.round((before.at + after.at) / 2),
    },
    ...sorted.slice(widest + 1),
  ];
};

/** Turns the gradient around, so that the last color comes first. */
export const reverseStops = (stops: readonly Stop[]): Stop[] =>
  sortStops(stops)
    .reverse()
    .map(({ color, at }) => ({ color, at: round(100 - at) }));

export const PREFIX = "gradient=";
const SHAPES: readonly string[] = ["linear", "radial", "conic"];
const MIXES: readonly string[] = ["srgb", "oklab", "oklch"];

/** Writes a gradient for the page address, after the "#". */
export const writeGradient = (gradient: Gradient): string =>
  `${PREFIX}${[
    gradient.shape,
    gradient.angle,
    gradient.x,
    gradient.y,
    gradient.mix,
    ...sortStops(gradient.stops).map(
      ({ color, at }) => `${color.slice(1)}-${at}`,
    ),
  ].join("_")}`;

/** Reads a gradient from the page address, or undefined when it isn't one. */
export const readGradient = (hash: string): Gradient | undefined => {
  if (!hash.startsWith(PREFIX)) return undefined;
  const [shape, angle, x, y, mix, ...rest] = hash
    .slice(PREFIX.length)
    .split("_");
  /** Checks for a whole number within limits. */
  const fits = (text: string, max: number) =>
    /^\d{1,3}$/.test(text ?? "") && Number(text) <= max;
  const stops = rest.map((part) => {
    const match = /^([\da-f]{6})-(\d{1,3})$/i.exec(part);
    return match && Number(match[2]) <= 100
      ? { color: `#${match[1].toLowerCase()}`, at: Number(match[2]) }
      : undefined;
  });
  if (
    !SHAPES.includes(shape) ||
    !MIXES.includes(mix) ||
    !fits(angle, 360) ||
    !fits(x, 100) ||
    !fits(y, 100) ||
    stops.length < 2 ||
    stops.length > MAX_STOPS ||
    !stops.every((stop) => stop !== undefined)
  )
    return undefined;
  return {
    shape: shape as Shape,
    angle: Number(angle),
    x: Number(x),
    y: Number(y),
    mix: mix as Mix,
    stops,
  };
};
