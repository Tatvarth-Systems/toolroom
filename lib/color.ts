import { COLOR_NAMES } from "./color-names";

/** An sRGB color with every channel from 0 to 1. */
export type Color = { r: number; g: number; b: number; alpha: number };

/** Lightness from 0 to 1, chroma from 0 to about 0.37, and hue in degrees. */
export type Oklch = { l: number; c: number; h: number };

type Triple = [number, number, number];

/** Below this chroma a color looks grey, so its hue means nothing. */
const GREY_CHROMA = 0.0004;
/** Room for floating-point noise when checking whether a color fits in sRGB. */
const GAMUT_SLACK = 0.0001;

/** Keeps a number between two limits. */
export const clamp = (value: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, value));

/** Rounds to a number of decimals and drops trailing zeros. */
export const round = (value: number, decimals = 0): number =>
  Number(value.toFixed(decimals)) + 0;

/** Brings an angle into the range from 0 up to 360. */
export const normalizeHue = (hue: number): number => ((hue % 360) + 360) % 360;

/** Removes the sRGB gamma curve from one channel. */
export const toLinear = (channel: number): number =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

/** Applies the sRGB gamma curve to one linear channel. */
export const fromLinear = (channel: number): number =>
  channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;

/** Converts a color to OKLab, using the matrices published with the color space. */
export const toOklab = ({ r, g, b }: Color): Triple => {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb,
  );
  const m = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb,
  );
  const s = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb,
  );
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

/** Converts OKLab to sRGB channels, which fall outside 0 to 1 when a screen can't show the color. */
export const oklabToRgb = ([lightness, a, b]: Triple): Triple => {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
};

/** Converts a color to OKLCH; greys get hue 0. */
export const toOklch = (color: Color): Oklch => {
  const [l, a, b] = toOklab(color);
  const c = Math.hypot(a, b);
  return c < GREY_CHROMA
    ? { l, c: 0, h: 0 }
    : { l, c, h: normalizeHue((Math.atan2(b, a) * 180) / Math.PI) };
};

/** Converts OKLCH to raw sRGB channels without limiting them. */
const oklchToRgb = ({ l, c, h }: Oklch): Triple => {
  const angle = (h * Math.PI) / 180;
  return oklabToRgb([l, c * Math.cos(angle), c * Math.sin(angle)]);
};

/** Tells whether an ordinary sRGB screen can show an OKLCH color. */
export const inSrgb = (oklch: Oklch): boolean =>
  oklchToRgb(oklch).every(
    (channel) => channel >= -GAMUT_SLACK && channel <= 1 + GAMUT_SLACK,
  );

/** Converts OKLCH to a color, lowering the chroma when needed so lightness and hue stay true. */
export const fromOklch = (oklch: Oklch, alpha = 1): Color => {
  const l = clamp(oklch.l);
  let c = Math.max(0, oklch.c);
  if (!inSrgb({ l, c, h: oklch.h })) {
    let low = 0;
    let high = c;
    for (let step = 0; step < 24; step += 1) {
      const middle = (low + high) / 2;
      if (inSrgb({ l, c: middle, h: oklch.h })) low = middle;
      else high = middle;
    }
    c = low;
  }
  const [r, g, b] = oklchToRgb({ l, c, h: oklch.h });
  return { r: clamp(r), g: clamp(g), b: clamp(b), alpha };
};

/** Returns hue, chroma, the smallest and the largest channel, shared by HSL, HSV and HWB. */
const hueParts = ({ r, g, b }: Color) => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let hue = 0;
  if (delta > 1e-9) {
    if (max === r) hue = (g - b) / delta;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
  }
  return { hue: normalizeHue(hue * 60), delta, max, min };
};

/** Converts a color to hue in degrees, and saturation and lightness from 0 to 1. */
export const toHsl = (color: Color): Triple => {
  const { hue, delta, max, min } = hueParts(color);
  const l = (max + min) / 2;
  const s = delta < 1e-9 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return [hue, s, l];
};

/** Converts a color to hue in degrees, and saturation and value from 0 to 1. */
export const toHsv = (color: Color): Triple => {
  const { hue, delta, max } = hueParts(color);
  return [hue, max ? delta / max : 0, max];
};

/** Converts a color to hue in degrees, and whiteness and blackness from 0 to 1. */
export const toHwb = (color: Color): Triple => {
  const { hue, max, min } = hueParts(color);
  return [hue, min, 1 - max];
};

/** Converts a color to CMYK with the plain formula, which knows nothing about inks or paper. */
export const toCmyk = ({
  r,
  g,
  b,
}: Color): [number, number, number, number] => {
  const k = 1 - Math.max(r, g, b);
  const rest = 1 - k;
  if (rest < 1e-9) return [0, 0, 0, 1];
  return [(rest - r) / rest, (rest - g) / rest, (rest - b) / rest, k];
};

/** Builds a color from hue, saturation and value. */
export const fromHsv = (
  hue: number,
  s: number,
  v: number,
  alpha = 1,
): Color => {
  /** Works out one channel from its place on the color wheel. */
  const channel = (n: number) => {
    const k = (n + normalizeHue(hue) / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: channel(5), g: channel(3), b: channel(1), alpha };
};

/** Builds a color from hue, saturation and lightness. */
export const fromHsl = (
  hue: number,
  s: number,
  l: number,
  alpha = 1,
): Color => {
  const v = l + s * Math.min(l, 1 - l);
  return fromHsv(hue, v ? 2 * (1 - l / v) : 0, v, alpha);
};

/** Reads "50%", ".5" or "128" as a share of the given full value. */
const readShare = (text: string, full: number): number =>
  text.endsWith("%") ? parseFloat(text) / 100 : parseFloat(text) / full;

/** Reads an angle in degrees, turns, radians or gradians. */
const readAngle = (text: string): number => {
  const value = parseFloat(text);
  if (text.endsWith("turn")) return value * 360;
  if (text.endsWith("grad")) return value * 0.9;
  if (text.endsWith("rad")) return (value * 180) / Math.PI;
  return value;
};

const HEX = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
const FUNCTION = /^(rgb|hsl|hsv|hsb|hwb|oklch|oklab|cmyk)a?\s*\(([^()]*)\)$/;
const PART = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?:%|deg|turn|rad|grad)?$/;

/** Reads HEX digits in any of the four CSS lengths. */
const parseHex = (digits: string): Color => {
  const full = digits.length < 5 ? digits.replace(/./g, "$&$&") : digits;
  const [r, g, b, alpha = 1] = (full.match(/../g) ?? []).map(
    (pair) => parseInt(pair, 16) / 255,
  );
  return { r, g, b, alpha };
};

/** Reads a color written as HEX, a CSS color name, or an rgb, hsl, hsv, hwb, oklab, oklch or cmyk function. */
export const parseColor = (text: string): Color | undefined => {
  const input = text.trim().toLowerCase().replace(/;$/, "");
  const hex = HEX.exec(input);
  if (hex) return parseHex(hex[1]);
  if (input === "transparent") return { r: 0, g: 0, b: 0, alpha: 0 };
  if (Object.hasOwn(COLOR_NAMES, input)) return parseHex(COLOR_NAMES[input]);

  // Three bare numbers, as copied from a design app, are read as RGB.
  const bare = /^\d+(?:\s*,\s*|\s+)\d+(?:\s*,\s*|\s+)\d+$/.test(input);
  const match = FUNCTION.exec(bare ? `rgb(${input})` : input);
  if (!match) return undefined;
  const [, space, body] = match;
  const parts = body
    .trim()
    .split(/[\s,/]+/)
    .map((part) => (part === "none" ? "0" : part));
  const size = space === "cmyk" ? 4 : 3;
  if (parts.length < size || parts.length > size + 1) return undefined;
  if (!parts.every((part) => PART.test(part))) return undefined;

  const [a, b, c, d] = parts;
  const alpha = parts[size] ? clamp(readShare(parts[size], 1)) : 1;
  switch (space) {
    case "rgb":
      return {
        r: clamp(readShare(a, 255)),
        g: clamp(readShare(b, 255)),
        b: clamp(readShare(c, 255)),
        alpha,
      };
    case "cmyk": {
      const [cyan, magenta, yellow, black] = [a, b, c, d].map((part) =>
        clamp(readShare(part, 100)),
      );
      return {
        r: (1 - cyan) * (1 - black),
        g: (1 - magenta) * (1 - black),
        b: (1 - yellow) * (1 - black),
        alpha,
      };
    }
    case "oklch":
      return fromOklch(
        {
          l: clamp(readShare(a, 1)),
          c: b.endsWith("%") ? (parseFloat(b) / 100) * 0.4 : parseFloat(b),
          h: normalizeHue(readAngle(c)),
        },
        alpha,
      );
    case "oklab": {
      const [x, y] = [b, c].map((part) =>
        part.endsWith("%") ? (parseFloat(part) / 100) * 0.4 : parseFloat(part),
      );
      return fromOklch(
        {
          l: clamp(readShare(a, 1)),
          c: Math.hypot(x, y),
          h: normalizeHue((Math.atan2(y, x) * 180) / Math.PI),
        },
        alpha,
      );
    }
    default: {
      const hue = readAngle(a);
      const x = clamp(readShare(b, 100));
      const y = clamp(readShare(c, 100));
      if (space === "hsl") return fromHsl(hue, x, y, alpha);
      if (space !== "hwb") return fromHsv(hue, x, y, alpha);
      // White and black that add up to more than 100% are scaled down to a grey.
      const total = Math.max(1, x + y);
      const value = 1 - y / total;
      return fromHsv(hue, value ? 1 - x / total / value : 0, value, alpha);
    }
  }
};

/** Writes a color as lowercase HEX, with two more digits only when it is see-through. */
export const toHex = ({ r, g, b, alpha }: Color): string =>
  `#${[r, g, b, ...(alpha < 1 ? [alpha] : [])]
    .map((channel) =>
      Math.round(clamp(channel) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

/** Returns " / 0.5" for a see-through color and nothing for a solid one. */
const alphaPart = (alpha: number): string =>
  alpha < 1 ? ` / ${round(alpha, 2)}` : "";

/** Writes a color as `rgb(29 78 216)`. */
export const formatRgb = ({ r, g, b, alpha }: Color): string =>
  `rgb(${[r, g, b].map((channel) => Math.round(channel * 255)).join(" ")}${alphaPart(alpha)})`;

/** Writes a color as `hsl(224 76% 48%)`. */
export const formatHsl = (color: Color): string => {
  const [h, s, l] = toHsl(color);
  return `hsl(${round(h, 1)} ${round(s * 100, 1)}% ${round(l * 100, 1)}%${alphaPart(color.alpha)})`;
};

/** Writes a color as `hwb(224 11% 15%)`. */
export const formatHwb = (color: Color): string => {
  const [h, w, b] = toHwb(color);
  return `hwb(${round(h, 1)} ${round(w * 100, 1)}% ${round(b * 100, 1)}%${alphaPart(color.alpha)})`;
};

/** Writes a color as `oklch(0.488 0.217 264.4)`. */
export const formatOklch = (color: Color): string => {
  const { l, c, h } = toOklch(color);
  return `oklch(${round(l, 3)} ${round(c, 3)} ${round(h, 1)}${alphaPart(color.alpha)})`;
};

/** Returns the WCAG relative luminance of a color, from 0 for black to 1 for white. */
export const luminance = ({ r, g, b }: Color): number =>
  0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

/** Returns the WCAG 2 contrast ratio between two solid colors, from 1 to 21. */
export const contrastRatio = (a: Color, b: Color): number => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/** Shows a ratio with two decimals, rounded down so that 4.499 never reads as a pass. */
export const formatRatio = (ratio: number): string =>
  `${(Math.floor(ratio * 100 + 1e-6) / 100).toFixed(2)}:1`;

/** Picks black or white, whichever is easier to read on a color. */
export const readableOn = (background: Color): "#000000" | "#ffffff" =>
  contrastRatio(background, { r: 1, g: 1, b: 1, alpha: 1 }) >=
  contrastRatio(background, { r: 0, g: 0, b: 0, alpha: 1 })
    ? "#ffffff"
    : "#000000";

/** Returns how different two colors look: 0 is the same, and about 0.02 is just noticeable. */
export const colorDistance = (a: Color, b: Color): number => {
  const [x, y] = [toOklab(a), toOklab(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};

/** Finds the CSS color name that looks closest, and whether it is an exact match. */
export const nearestName = (color: Color): { name: string; exact: boolean } => {
  let name = "black";
  let least = Infinity;
  for (const [candidate, hex] of Object.entries(COLOR_NAMES)) {
    const distance = colorDistance(color, parseHex(hex));
    if (distance < least) [name, least] = [candidate, distance];
  }
  return {
    name,
    exact: toHex({ ...color, alpha: 1 }) === `#${COLOR_NAMES[name]}`,
  };
};
