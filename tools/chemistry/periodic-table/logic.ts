import { ELEMENTS, type Element } from "../_kit/atomic-weights";
import { FACTS } from "./element-facts";

/** Where an element stands: column 1 to 18 and row 1 to 7, with the two long rows below as 9 and 10. */
export type Place = { column: number; row: number };

const NOBLE = [0, 2, 10, 18, 36, 54, 86, 118];

/** Works out the place of an element in the usual table with 18 columns. */
export const placeOf = (z: number): Place => {
  if (z >= 57 && z <= 71) return { column: z - 54, row: 9 };
  if (z >= 89 && z <= 103) return { column: z - 86, row: 10 };
  const row = NOBLE.findIndex((last) => z <= last);
  const after = z - NOBLE[row - 1];
  const before = NOBLE[row] - z;
  if (z === 1) return { column: 1, row };
  return { column: after <= 2 && z !== 2 ? after : 18 - before, row };
};

/** Tells the period of an element. */
export const periodOf = (z: number): number =>
  NOBLE.findIndex((last) => z <= last);

export const BLOCKS = [
  "Alkali metal",
  "Alkaline earth metal",
  "Transition metal",
  "Post-transition metal",
  "Metalloid",
  "Nonmetal",
  "Halogen",
  "Noble gas",
  "Lanthanide",
  "Actinide",
] as const;

export type Block = (typeof BLOCKS)[number];

export const VIEWS = [
  { value: "weight", label: "Atomic weight" },
  { value: "electronegativity", label: "Electronegativity" },
  { value: "melts", label: "Melting point (°C)" },
  { value: "boils", label: "Boiling point (°C)" },
  { value: "density", label: "Density (g/cm³)" },
] as const;

export type View = (typeof VIEWS)[number]["value"];

/** Turns kelvin into degrees Celsius. */
export const toCelsius = (kelvin: number): number => kelvin - 273.15;

/** Writes the atomic weight, in brackets when it is only the mass number of an isotope. */
export const writeWeight = ({ weight, isotope }: Element): string =>
  isotope ? `[${weight}]` : String(Number(weight.toFixed(3)));

/** Gives the small figure shown in a cell, or a dash when it isn't known. */
export const cellFigure = (element: Element, view: View): string => {
  if (view === "weight") return writeWeight(element);
  const value = FACTS[element.symbol][view];
  if (value === undefined) return "–";
  if (view === "melts" || view === "boils")
    return toCelsius(value).toFixed(0).replace("-", "−");
  return String(Number(value.toPrecision(3)));
};

/** Finds elements by symbol, number or part of the name; an exact symbol comes first. */
export const searchElements = (text: string): readonly Element[] => {
  const query = text.trim().toLowerCase();
  if (!query) return [];
  const spelling = query
    .replace("aluminum", "aluminium")
    .replace("cesium", "caesium")
    .replace("sulph", "sulf");
  const exact = ELEMENTS.filter(
    ({ symbol, z }) => symbol.toLowerCase() === query || String(z) === query,
  );
  const named = ELEMENTS.filter(
    (element) =>
      !exact.includes(element) &&
      element.name.toLowerCase().includes(spelling) &&
      query.length > 1,
  );
  return [...exact, ...named];
};

/** Writes an electron configuration with raised figures: [Ar]4s1 3d10 becomes [Ar] 4s¹ 3d¹⁰. */
export const writeShells = (shells: string): string =>
  shells
    .replace(/\](?=\d)/, "] ")
    .replace(/([spdf])(\d+)/g, (_, shell: string, count: string) =>
      shell.concat(
        count.replace(/\d/g, (digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(digit)]),
      ),
    );
