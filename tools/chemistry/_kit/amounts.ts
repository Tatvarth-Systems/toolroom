import { formatNumber, numberLocale } from "@/lib/money";

const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** Rounds to a number of significant figures. */
export const toFigures = (value: number, figures: number): number =>
  Number.isFinite(value) && value ? Number(value.toPrecision(figures)) : value;

/** Writes a power of ten with raised figures, such as 10⁻⁵. */
const powerOfTen = (power: number): string =>
  `10${power < 0 ? "⁻" : ""}${String(Math.abs(power)).replace(
    /\d/g,
    (digit) => SUPERSCRIPTS[Number(digit)],
  )}`;

/** Writes a measured amount with a number of significant figures, and very small or large ones as 1.2 × 10⁻⁵. */
export const formatFigures = (value: number, figures = 5): string => {
  if (!value || !Number.isFinite(value)) return formatNumber(value || 0);
  const rounded = toFigures(value, figures);
  const power = Math.floor(Math.log10(Math.abs(rounded)));
  if (power < -4 || power > 8)
    return `${formatNumber(toFigures(rounded / 10 ** power, figures), figures)} × ${powerOfTen(power)}`;
  return formatNumber(rounded, Math.max(0, figures - 1 - power));
};

/** Writes grams in the unit that reads best: mg, g or kg. */
export const formatMass = (grams: number, figures = 5): string => {
  const size = Math.abs(grams);
  if (size && size < 0.1) return `${formatFigures(grams * 1000, figures)} mg`;
  if (size >= 1000) return `${formatFigures(grams / 1000, figures)} kg`;
  return `${formatFigures(grams, figures)} g`;
};

/** Writes moles as mmol or mol. */
export const formatMoles = (moles: number, figures = 5): string =>
  moles && Math.abs(moles) < 0.1
    ? `${formatFigures(moles * 1000, figures)} mmol`
    : `${formatFigures(moles, figures)} mol`;

/** Writes a volume given in litres in µL, mL or L. */
export const formatVolume = (litres: number, figures = 4): string => {
  const size = Math.abs(litres);
  if (size && size < 1e-3) return `${formatFigures(litres * 1e6, figures)} µL`;
  if (size < 1) return `${formatFigures(litres * 1000, figures)} mL`;
  return `${formatFigures(litres, figures)} L`;
};

/** Writes a strength given in mol/L in nM, µM, mM or M. */
export const formatMolar = (molar: number, figures = 4): string => {
  const size = Math.abs(molar);
  if (size && size < 1e-6) return `${formatFigures(molar * 1e9, figures)} nM`;
  if (size && size < 1e-3) return `${formatFigures(molar * 1e6, figures)} µM`;
  if (size && size < 0.1) return `${formatFigures(molar * 1000, figures)} mM`;
  return `${formatFigures(molar, figures)} M`;
};

/** Writes a number with closing zeros, as labs do for burette readings and strengths: 24.60. */
export const formatFixed = (
  value: number,
  least: number,
  most = least,
): string =>
  value.toLocaleString(numberLocale(), {
    minimumFractionDigits: least,
    maximumFractionDigits: most,
  });
