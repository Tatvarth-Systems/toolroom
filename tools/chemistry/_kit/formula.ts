import { findElement } from "./atomic-weights";
import { findByCase } from "./reagents";

/** How many atoms of each element, in the order in which they appear in the formula. */
export type AtomCounts = Readonly<Record<string, number>>;

export type Formula = {
  counts: AtomCounts;
  /** Positive for cations, negative for anions. */
  charge: number;
  /** The number typed in front, as in 2H2O; it is already part of `counts`. */
  coefficient: number;
  /** The formula with small figures, such as CuSO₄·5H₂O. */
  pretty: string;
};

export type FormulaResult = { formula?: Formula; error?: string };

const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";
const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const CLOSING: Readonly<Record<string, string>> = {
  "(": ")",
  "[": "]",
  "{": "}",
};
const MAX_LENGTH = 200;

/** Writes digits as small lowered figures; a point stays a point. */
export const asSubscript = (text: string): string =>
  text.replace(/\d/g, (digit) => SUBSCRIPTS[Number(digit)]);

/** Writes a charge as raised figures, such as ²⁻ or ⁺. */
export const asCharge = (charge: number): string => {
  if (!charge) return "";
  const size = Math.abs(charge);
  const figures =
    size === 1
      ? ""
      : String(size).replace(/\d/g, (digit) => SUPERSCRIPTS[Number(digit)]);
  return `${figures}${charge > 0 ? "⁺" : "⁻"}`;
};

/** Turns copied text into plain characters: small figures, odd dashes and the many kinds of middle dot. */
const normalize = (text: string): string =>
  text
    .replace(/[₀-₉]/g, (digit) => String(SUBSCRIPTS.indexOf(digit)))
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+[⁺⁻]?|[⁺⁻]/g, (raised) => {
      const plain = [...raised]
        .map((mark) =>
          mark === "⁺" ? "+" : mark === "⁻" ? "-" : SUPERSCRIPTS.indexOf(mark),
        )
        .join("");
      return `^${plain}`;
    })
    .replace(/[−–—]/g, "-")
    .replace(/[•∙⋅*×]/g, "·")
    // Labels also leave the dot out, as in CuSO4 5H2O.
    .replace(/(?<=[A-Za-z\d)\]])\s+(?=\d+(?:\.\d+)?\s*H2O)/g, "·")
    // A full stop is a hydrate dot in CuSO4.5H2O and NH2OH.HCl, but a decimal point in Fe0.95O.
    .replace(/\s*[·.]\s*((?:\d+(?:\.\d+)?)?H2O|[A-Z([{])/g, "·$1")
    .replace(/\s+/g, "");

type Parsed = { counts: Map<string, number>; pretty: string };

/** Signals a formula that can't be read; the message is written for the visitor. */
class FormulaError extends Error {}

/** Adds the atoms of one part to a total, multiplied. */
const addCounts = (
  total: Map<string, number>,
  part: ReadonlyMap<string, number>,
  times: number,
): void => {
  for (const [symbol, count] of part)
    total.set(symbol, (total.get(symbol) ?? 0) + count * times);
};

/** Reads one part of a formula, without hydrate dots or charge. */
const readPart = (text: string): Parsed => {
  let at = 0;

  /** Reads the number behind an atom or a bracket; 1 when there is none. */
  const readCount = (): { count: number; shown: string } => {
    const match = /^\d+(?:\.\d+)?/.exec(text.slice(at));
    if (!match) return { count: 1, shown: "" };
    at += match[0].length;
    const count = Number(match[0]);
    if (!count) throw new FormulaError("A number of atoms can't be 0");
    if (count > 1e6)
      throw new FormulaError("That number of atoms is too large");
    return { count, shown: asSubscript(match[0]) };
  };

  /** Reads atoms and brackets until the closing bracket or the end. */
  const readGroup = (closing?: string): Parsed => {
    const counts = new Map<string, number>();
    let pretty = "";
    while (at < text.length && text[at] !== closing) {
      const mark = text[at];
      if (CLOSING[mark]) {
        at += 1;
        const inner = readGroup(CLOSING[mark]);
        if (text[at] !== CLOSING[mark])
          throw new FormulaError(`A closing "${CLOSING[mark]}" is missing`);
        if (!inner.counts.size) throw new FormulaError("A bracket is empty");
        at += 1;
        const { count, shown } = readCount();
        addCounts(counts, inner.counts, count);
        pretty += `${mark}${inner.pretty}${CLOSING[mark]}${shown}`;
        continue;
      }
      if (/[)\]}]/.test(mark))
        throw new FormulaError(`There is a "${mark}" without an opening one`);
      const two = text.slice(at, at + 2);
      const symbol =
        /^[A-Z][a-z]$/.test(two) && findElement(two)
          ? two
          : findElement(mark)
            ? mark
            : undefined;
      if (!symbol) {
        const wrong = /^[A-Za-z][a-z]?/.exec(text.slice(at))?.[0] ?? mark;
        throw new FormulaError(
          /[a-z]/.test(mark)
            ? `Start each element with a capital letter, such as NaCl. "${wrong}" isn't one`
            : /[A-Z]/.test(mark)
              ? `There is no element "${wrong}"`
              : `"${mark}" doesn't belong in a formula`,
        );
      }
      at += symbol.length;
      const { count, shown } = readCount();
      counts.set(symbol, (counts.get(symbol) ?? 0) + count);
      pretty += `${symbol}${shown}`;
    }
    return { counts, pretty };
  };

  return readGroup();
};

/** Takes the charge off the end of a formula. */
const splitCharge = (text: string): { body: string; charge: number } => {
  const marked = /\^\{?(\d*)([+-])\}?$|\^\{?([+-])(\d+)\}?$/.exec(text);
  if (marked) {
    const size = Number(marked[1] || marked[4] || 1);
    const sign = (marked[2] ?? marked[3]) === "-" ? -1 : 1;
    return { body: text.slice(0, marked.index), charge: sign * size };
  }
  if (text.includes("^"))
    throw new FormulaError("Write a charge at the end, such as SO4^2-");
  const plain = /(\d*)([+-]+)$/.exec(text);
  if (!plain) return { body: text, charge: 0 };
  const [, digits, signs] = plain;
  const body = text.slice(0, text.length - signs.length);
  const sign = signs[0] === "-" ? -1 : 1;
  const stem = body.slice(0, body.length - digits.length);
  const isSingle = /^[A-Z][a-z]?$/.test(stem);
  // Behind a square bracket the number belongs to the charge: [Fe(CN)6]3- is one ion.
  if (digits.length === 1 && signs.length === 1 && stem.endsWith("]"))
    return { body: stem, charge: sign * Number(digits) };
  if (digits && signs.length === 1) {
    // Ca2+ can only mean the ion, but O2- and I3- could be either, and so could SO42-.
    if (isSingle && sign > 0 && digits.length === 1)
      return { body: stem, charge: Number(digits) };
    if (isSingle || digits.length > 1)
      throw new FormulaError(
        `Put a ^ in front of the charge: ${stem}${digits.slice(0, -1)}^${digits.slice(-1)}${signs} or ${stem}${digits}^${signs}`,
      );
  }
  return { body, charge: sign * signs.length };
};

/** Reads a chemical formula with brackets, water of crystallisation and a charge. Blank gives neither a result nor an error. */
export const parseFormula = (text: string): FormulaResult => {
  const cleaned = normalize(text);
  if (!cleaned) return {};
  if (cleaned.length > MAX_LENGTH) return { error: "That formula is too long" };
  try {
    const { body, charge } = splitCharge(cleaned);
    const counts = new Map<string, number>();
    const shown: string[] = [];
    let coefficient = 1;
    for (const [index, part] of body.split("·").entries()) {
      const [, front, rest] =
        /^(\d+(?:\.\d+)?(?:\/\d+)?)?(.*)$/.exec(part) ?? [];
      const [top, bottom = "1"] = (front ?? "1").split("/");
      const times = Number(top) / Number(bottom);
      if (!rest)
        throw new FormulaError(
          index ? "Something is missing after the dot" : "Add a formula",
        );
      if (!(times > 0) || !Number.isFinite(times))
        throw new FormulaError("The number in front can't be 0");
      const read = readPart(rest);
      addCounts(counts, read.counts, times);
      if (!index) coefficient = times;
      shown.push(`${front ?? ""}${read.pretty}`);
    }
    return {
      formula: {
        counts: Object.fromEntries(counts),
        charge: charge * coefficient,
        coefficient,
        pretty: `${shown.join("·")}${asCharge(charge)}`,
      },
    };
  } catch (error) {
    if (!(error instanceof FormulaError)) throw error;
    const meant = findByCase(text);
    return {
      error: meant ? `Did you mean ${meant}?` : `${error.message}.`,
    };
  }
};

/** Adds up the atomic weights of a formula in g/mol. The weight of electrons is too small to matter. */
export const molarMass = (counts: AtomCounts): number =>
  Object.entries(counts).reduce(
    (sum, [symbol, count]) => sum + (findElement(symbol)?.weight ?? 0) * count,
    0,
  );
