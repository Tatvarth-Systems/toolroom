import { formatHsl, formatOklch, parseColor } from "@/lib/color";

export type NamedColor = { name: string; hex: string };
export type Notation = "hex" | "oklch" | "hsl";
export type ExportFormat = "css" | "tailwind4" | "tailwind3" | "scss" | "json";

export const EXPORT_FORMATS = [
  { value: "css", label: "CSS variables" },
  { value: "tailwind4", label: "Tailwind CSS 4" },
  { value: "tailwind3", label: "Tailwind CSS 3" },
  { value: "scss", label: "Sass" },
  { value: "json", label: "JSON" },
] as const satisfies readonly { value: ExportFormat; label: string }[];

export const NOTATIONS = [
  { value: "hex", label: "HEX" },
  { value: "oklch", label: "OKLCH" },
  { value: "hsl", label: "HSL" },
] as const satisfies readonly { value: Notation; label: string }[];

/** Turns a typed name into one that is safe in CSS, e.g. "Brand Blue!" becomes "brand-blue". */
export const tokenName = (text: string, fallback = "brand"): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || fallback;

/** Writes a HEX color in the chosen notation. */
export const inNotation = (hex: string, notation: Notation): string => {
  const color = notation !== "hex" && parseColor(hex);
  if (!color) return hex;
  return notation === "oklch" ? formatOklch(color) : formatHsl(color);
};

/** Writes a family of colors as code; each name is a step such as "500". */
export const exportColors = (
  family: string,
  colors: readonly NamedColor[],
  format: ExportFormat,
  notation: Notation,
): string => {
  const values = colors.map(
    ({ name, hex }) => [name, inNotation(hex, notation)] as const,
  );
  /** Writes one declaration per color with a prefix. */
  const lines = (prefix: string, indent = "  ") =>
    values
      .map(([name, value]) => `${indent}${prefix}${family}-${name}: ${value};`)
      .join("\n");

  switch (format) {
    case "css":
      return `:root {\n${lines("--")}\n}`;
    case "tailwind4":
      return `@theme {\n${lines("--color-")}\n}`;
    case "scss":
      return lines("$", "");
    case "json":
      // A list of pairs keeps number-like steps such as "50" in order when read by eye.
      return `{\n  "${family}": {\n${values
        .map(([name, value]) => `    "${name}": "${value}"`)
        .join(",\n")}\n  }\n}`;
    case "tailwind3":
      return `module.exports = {
  theme: {
    extend: {
      colors: {
        ${/^[a-z]+$/.test(family) ? family : `"${family}"`}: {
${values.map(([name, value]) => `          ${name}: "${value}",`).join("\n")}
        },
      },
    },
  },
};`;
  }
};

/** Draws the colors as a row of labelled swatches in an SVG file that design apps can open. */
export const swatchSvg = (colors: readonly NamedColor[]): string => {
  const size = 120;
  const body = colors
    .map(({ name, hex }, index) => {
      const x = index * size;
      return `  <rect x="${x}" width="${size}" height="${size}" fill="${hex}"/>
  <text x="${x + 8}" y="${size + 20}">${name}</text>
  <text x="${x + 8}" y="${size + 38}">${hex}</text>`;
    })
    .join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${colors.length * size}" height="${size + 50}" font-family="sans-serif" font-size="13" fill="#222">
${body}
</svg>
`;
};
