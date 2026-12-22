import { fromOklch, parseColor, toHex, toOklch } from "@/lib/color";

/** The eleven steps, with the lightness each aims for and its share of the full chroma. */
const STEPS = [
  { name: "50", l: 0.975, chroma: 0.12 },
  { name: "100", l: 0.945, chroma: 0.25 },
  { name: "200", l: 0.89, chroma: 0.45 },
  { name: "300", l: 0.82, chroma: 0.7 },
  { name: "400", l: 0.725, chroma: 0.92 },
  { name: "500", l: 0.64, chroma: 1 },
  { name: "600", l: 0.56, chroma: 0.98 },
  { name: "700", l: 0.48, chroma: 0.88 },
  { name: "800", l: 0.41, chroma: 0.74 },
  { name: "900", l: 0.35, chroma: 0.6 },
  { name: "950", l: 0.255, chroma: 0.42 },
] as const;

/** A pale base can't be scaled up beyond this chroma, which is already vivid. */
const MAX_CHROMA = 0.26;

export type ScaleStep = { name: string; hex: string; isBase: boolean };

/** Builds the steps 50 to 950 around a color, which stays unchanged at the step closest to its lightness. */
export const buildScale = (base: string): ScaleStep[] => {
  const color = parseColor(base);
  if (!color) return [];
  const { l, c, h } = toOklch(color);
  const distances = STEPS.map((step) => Math.abs(step.l - l));
  const anchor = distances.indexOf(Math.min(...distances));
  const target = STEPS[anchor];
  const peak = Math.max(c, Math.min(MAX_CHROMA, c / target.chroma));

  return STEPS.map((step, index) => {
    if (index === anchor)
      return { name: step.name, hex: toHex(color), isBase: true };
    // Steps are stretched between the base and the light or dark end, so they stay evenly spaced.
    const end = index < anchor ? STEPS[0].l : STEPS[STEPS.length - 1].l;
    const lightness = l + ((step.l - target.l) / (end - target.l)) * (end - l);
    return {
      name: step.name,
      hex: toHex(fromOklch({ l: lightness, c: peak * step.chroma, h })),
      isBase: false,
    };
  });
};
