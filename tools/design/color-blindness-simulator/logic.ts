import {
  colorDistance,
  fromLinear,
  parseColor,
  toHex,
  toLinear,
} from "@/lib/color";

export type Vision = "protan" | "deutan" | "tritan" | "mono";

type Matrix = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

const IDENTITY: Matrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/**
 * Matrices for linear RGB. The first three are the full-strength ones from Machado, Oliveira and
 * Fernandes, "A Physiologically-based Model for Simulation of Color Vision Deficiency" (2009).
 * The last keeps only the relative luminance.
 */
const MATRICES: Record<Vision, Matrix> = {
  protan: [
    0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882,
    -0.048116, 1.051998,
  ],
  deutan: [
    0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182,
    0.04294, 0.968881,
  ],
  tritan: [
    1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733,
    0.691367, 0.3039,
  ],
  mono: [
    0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722,
  ],
};

export const VISIONS = [
  {
    value: "protan",
    label: "Red-blind",
    detail: "Protanopia: reds look dark and brownish",
  },
  {
    value: "deutan",
    label: "Green-blind",
    detail: "Deuteranopia: the most common group",
  },
  {
    value: "tritan",
    label: "Blue-blind",
    detail: "Tritanopia: rare, blue and green look alike",
  },
  {
    value: "mono",
    label: "No color",
    detail: "Achromatopsia: very rare, only light and dark",
  },
] as const satisfies readonly {
  value: Vision;
  label: string;
  detail: string;
}[];

/** Blends between normal vision and the full deficiency; strength runs from 0 to 1. */
const matrixFor = (vision: Vision, strength: number): Matrix =>
  MATRICES[vision].map(
    (value, index) => IDENTITY[index] + (value - IDENTITY[index]) * strength,
  ) as unknown as Matrix;

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => toLinear(i / 255));
/** Enough steps that every one of the 256 output levels is hit exactly. */
const LEVELS = 8192;
const GAMMA = Uint8Array.from({ length: LEVELS + 1 }, (_, i) =>
  Math.round(fromLinear(i / LEVELS) * 255),
);

/** Changes RGBA pixels in place to how somebody with the deficiency sees them. */
export const simulatePixels = (
  pixels: Uint8ClampedArray,
  vision: Vision,
  strength: number,
): void => {
  const m = matrixFor(vision, strength);
  /** Looks up the final level for a linear value. */
  const level = (value: number) =>
    GAMMA[Math.round(Math.min(1, Math.max(0, value)) * LEVELS)];
  for (let i = 0; i < pixels.length; i += 4) {
    const r = LINEAR[pixels[i]];
    const g = LINEAR[pixels[i + 1]];
    const b = LINEAR[pixels[i + 2]];
    pixels[i] = level(m[0] * r + m[1] * g + m[2] * b);
    pixels[i + 1] = level(m[3] * r + m[4] * g + m[5] * b);
    pixels[i + 2] = level(m[6] * r + m[7] * g + m[8] * b);
  }
};

/** Returns how one HEX color looks to somebody with the deficiency. */
export const simulateHex = (
  hex: string,
  vision: Vision,
  strength: number,
): string => {
  const color = parseColor(hex);
  if (!color) return hex;
  const pixel = new Uint8ClampedArray(
    [color.r, color.g, color.b, 1].map((channel) => channel * 255),
  );
  simulatePixels(pixel, vision, strength);
  return toHex({
    r: pixel[0] / 255,
    g: pixel[1] / 255,
    b: pixel[2] / 255,
    alpha: 1,
  });
};

/** Colors nearer than this are hard to tell apart in a chart or a small label. */
const TOO_CLOSE = 0.08;

export type Clash = { first: number; second: number };

/** Finds pairs that are clearly different at first and hard to tell apart with the deficiency. */
export const findClashes = (
  colors: readonly string[],
  vision: Vision,
  strength: number,
): Clash[] => {
  const before = colors.map((hex) => parseColor(hex)!);
  const after = colors.map((hex) =>
    parseColor(simulateHex(hex, vision, strength))!,
  );
  return colors.flatMap((_, first) =>
    colors
      .slice(first + 1)
      .map((__, offset) => ({ first, second: first + 1 + offset }))
      .filter(
        ({ second }) =>
          colorDistance(before[first], before[second]) >= TOO_CLOSE &&
          colorDistance(after[first], after[second]) < TOO_CLOSE,
      ),
  );
};
