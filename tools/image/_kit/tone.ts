import type { Size } from "./size-plan";

/** Light and color of a photo. Everything goes from -100 to 100 or from 0 to 100, and 0 changes nothing. */
export type Tone = {
  brightness: number;
  contrast: number;
  highlights: number;
  shadows: number;
  saturation: number;
  warmth: number;
  /** From here on only from 0 to 100. */
  fade: number;
  sepia: number;
  vignette: number;
  sharpness: number;
};

export const PLAIN_TONE: Tone = {
  brightness: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  saturation: 0,
  warmth: 0,
  fade: 0,
  sepia: 0,
  vignette: 0,
  sharpness: 0,
};

/** Ready-made looks. Each one only sets the sliders, so it can be changed further. */
export const LOOKS: readonly { name: string; tone: Partial<Tone> }[] = [
  { name: "Original", tone: {} },
  {
    name: "Vivid",
    tone: { contrast: 18, saturation: 35, shadows: 15, sharpness: 20 },
  },
  { name: "Warm", tone: { warmth: 40, saturation: 10, brightness: 5 } },
  { name: "Cool", tone: { warmth: -40, contrast: 8 } },
  {
    name: "Soft",
    tone: { contrast: -22, shadows: 35, brightness: 10, saturation: -8 },
  },
  {
    name: "Faded",
    tone: { fade: 60, saturation: -25, warmth: 12, contrast: -5 },
  },
  { name: "Black and white", tone: { saturation: -100, contrast: 12 } },
  {
    name: "Noir",
    tone: { saturation: -100, contrast: 50, shadows: -30, vignette: 55 },
  },
  { name: "Sepia", tone: { sepia: 85, fade: 20, vignette: 20 } },
];

/** Keeps a value between 0 and 1. */
const unit = (value: number): number => Math.min(1, Math.max(0, value));

/** Works out what becomes of each of the 256 steps of one color channel. */
const curveFor = (tone: Tone, gain: number): Float32Array => {
  const [light, contrast, high, low, fade] = [
    tone.brightness,
    tone.contrast,
    tone.highlights,
    tone.shadows,
    tone.fade,
  ].map((value) => value / 100);
  const gamma = 2 ** -light;
  const slope = contrast > 0 ? 1 + contrast * 1.2 : 1 + contrast * 0.7;
  return Float32Array.from({ length: 256 }, (_, step) => {
    let value = unit((step / 255) * gain) ** gamma;
    value = unit(0.5 + (value - 0.5) * slope);
    // These factors keep the curve rising, so that no tones swap places.
    value += low * (low > 0 ? 2 : 0.95) * value * (1 - value) ** 3;
    value += high * (high > 0 ? 0.95 : 2) * (1 - value) * value ** 3;
    return unit(value * (1 - fade * 0.28) + fade * 0.14) * 255;
  });
};

/** Averages one channel over a square around each dot. */
export const blur = (
  source: Uint8ClampedArray,
  { width, height }: Size,
  radius: number,
): Uint8ClampedArray => {
  const across = new Uint8ClampedArray(source.length);
  const both = new Uint8ClampedArray(source.length);
  /** Runs along a row or column and keeps a sum of what is near. */
  const run = (
    from: Uint8ClampedArray,
    to: Uint8ClampedArray,
    start: number,
    step: number,
    count: number,
  ) => {
    /** Reads a dot, or the last one at the edge. */
    const at = (index: number) =>
      from[start + Math.min(count - 1, Math.max(0, index)) * step];
    let sum = 0;
    for (let i = -radius; i <= radius; i += 1) sum += at(i);
    for (let i = 0; i < count; i += 1) {
      to[start + i * step] = sum / (2 * radius + 1);
      sum += at(i + radius + 1) - at(i - radius);
    }
  };
  for (let y = 0; y < height; y += 1) run(source, across, y * width, 1, width);
  for (let x = 0; x < width; x += 1) run(across, both, x, width, height);
  return both;
};

/** Makes edges clearer. The reach grows with the picture, so that a preview looks like the full size. */
const sharpen = (data: Uint8ClampedArray, size: Size, amount: number): void => {
  const light = new Uint8ClampedArray(size.width * size.height);
  for (let i = 0; i < light.length; i += 1)
    light[i] =
      data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114;
  const radius = Math.max(
    1,
    Math.round(Math.max(size.width, size.height) / 1400),
  );
  const soft = blur(light, size, radius);
  for (let i = 0; i < light.length; i += 1) {
    const more = (light[i] - soft[i]) * amount;
    for (let c = 0; c < 3; c += 1) data[i * 4 + c] += more;
  }
};

/** Tells whether there is anything to change. */
export const isPlain = (tone: Tone): boolean =>
  Object.values(tone).every((value) => value === 0);

/** Changes light and color of pixels in place. */
export const applyTone = (
  data: Uint8ClampedArray,
  size: Size,
  tone: Tone,
): void => {
  if (isPlain(tone)) return;
  const warm = tone.warmth / 100;
  const curves = [1 + warm * 0.16, 1, 1 - warm * 0.16].map((gain) =>
    curveFor(tone, gain),
  );
  const color = 1 + tone.saturation / 100;
  const sepia = tone.sepia / 100;
  const dark = (tone.vignette / 100) * 0.8;
  const [middle, center] = [size.width / 2, size.height / 2];
  for (let y = 0; y < size.height; y += 1)
    for (let x = 0; x < size.width; x += 1) {
      const at = (y * size.width + x) * 4;
      let r = curves[0][data[at]];
      let g = curves[1][data[at + 1]];
      let b = curves[2][data[at + 2]];
      const gray = r * 0.299 + g * 0.587 + b * 0.114;
      if (color !== 1) {
        r = gray + (r - gray) * color;
        g = gray + (g - gray) * color;
        b = gray + (b - gray) * color;
      }
      if (sepia) {
        r += (gray * 1.08 + 14 - r) * sepia;
        g += (gray * 0.93 + 6 - g) * sepia;
        b += (gray * 0.74 - b) * sepia;
      }
      if (dark) {
        const far =
          (((x - middle) / middle) ** 2 + ((y - center) / center) ** 2) / 2;
        const near = unit((far - 0.12) / 0.88);
        const keep = 1 - dark * near * near * (3 - 2 * near);
        r *= keep;
        g *= keep;
        b *= keep;
      }
      data[at] = r;
      data[at + 1] = g;
      data[at + 2] = b;
    }
  if (tone.sharpness) sharpen(data, size, tone.sharpness / 50);
};

/** Suggests brightness and contrast that spread the tones of a photo over the whole range. */
export const suggestTone = (
  data: Uint8ClampedArray,
): Pick<Tone, "brightness" | "contrast"> => {
  const counts = new Uint32Array(256);
  let total = 0;
  for (let at = 0; at < data.length; at += 4) {
    if (data[at + 3] < 128) continue;
    counts[
      Math.round(data[at] * 0.299 + data[at + 1] * 0.587 + data[at + 2] * 0.114)
    ] += 1;
    total += 1;
  }
  if (!total) return { brightness: 0, contrast: 0 };
  /** Finds the tone below which a share of the dots lies. */
  const below = (share: number): number => {
    let sum = 0;
    return (
      counts.findIndex((count) => {
        sum += count;
        return sum >= total * share;
      }) / 255
    );
  };
  const [low, middle, high] = [below(0.01), below(0.5), below(0.99)];
  const light = -Math.log2(
    Math.log(0.47) / Math.log(Math.min(0.98, Math.max(0.02, middle))),
  );
  const brightness = Math.round(Math.min(60, Math.max(-40, light * 60)));
  const gamma = 2 ** (-brightness / 100);
  const range = Math.max(0.2, high ** gamma - low ** gamma);
  return {
    brightness,
    contrast: Math.round(Math.min(45, Math.max(0, (0.94 / range - 1) * 75))),
  };
};
