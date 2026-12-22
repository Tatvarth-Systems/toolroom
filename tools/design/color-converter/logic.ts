import {
  formatHsl,
  formatHwb,
  formatOklch,
  formatRgb,
  nearestName,
  round,
  toCmyk,
  toHex,
  toHsv,
  type Color,
} from "@/lib/color";

export type Format = { label: string; value: string };

/** Writes a color in every format the page shows. CMYK and HSV have no CSS syntax, so they use the usual notation. */
export const describeColor = (color: Color): Format[] => {
  const [h, s, v] = toHsv(color);
  const { name, exact } = nearestName(color);
  return [
    { label: "HEX", value: toHex(color) },
    { label: "RGB", value: formatRgb(color) },
    { label: "HSL", value: formatHsl(color) },
    { label: "OKLCH", value: formatOklch(color) },
    { label: "HWB", value: formatHwb(color) },
    {
      label: "HSV / HSB",
      value: `hsv(${round(h, 1)}, ${round(s * 100, 1)}%, ${round(v * 100, 1)}%)`,
    },
    {
      label: "CMYK (estimate)",
      value: `cmyk(${toCmyk(color)
        .map((ink) => `${Math.round(ink * 100)}%`)
        .join(", ")})`,
    },
    {
      label: exact && color.alpha === 1 ? "CSS name" : "Closest CSS name",
      value: name,
    },
  ];
};
