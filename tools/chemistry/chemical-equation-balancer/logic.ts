import { asCharge, parseFormula, type AtomCounts } from "../_kit/formula";
import {
  absolute,
  add,
  divide,
  hcf,
  lcm,
  multiply,
  parseRational,
  rational,
  subtract,
  type Rational,
} from "../../calculators/_kit/rational";

export type Substance = {
  /** The formula as typed, without the number in front and the state. */
  text: string;
  pretty: string;
  counts: AtomCounts;
  charge: number;
  /** The number typed in front of it, 1 when there is none. */
  typed: number;
};

export type Equation = { left: Substance[]; right: Substance[] };

export type EquationResult = {
  equation?: Equation;
  /** One whole number per substance, left side first. */
  answers?: number[][];
  /** Several answers fit, and the numbers that were typed are one of them. */
  isTyped?: boolean;
  error?: string;
};

const ZERO = rational(BigInt(0));
const ONE = rational(BigInt(1));
const ARROW = /<=>|<->|[⇌⇄↔→⟶⇒]|-+>|=+>?/;
const STATE = /\((?:s|l|g|aq)\)/gi;
const MAX_SUBSTANCES = 12;
/** How far to search when several answers fit, and how many to show. */
const MAX_FREE = 12;
const MAX_ANSWERS = 5;
const MAX_NUMBER = 1e9;

/** Splits one side at each plus sign that isn't a charge. */
export const splitSide = (side: string): string[] => {
  const parts: string[] = [];
  let start = 0;
  for (let at = 0; at < side.length; at += 1) {
    if (side[at] !== "+") continue;
    const before = side.slice(start, at);
    const after = side.slice(at + 1);
    // The plus is a charge in Fe^2+, at the end, and in front of another plus as in Na+ + Cl-.
    const isCharge =
      /\^\d*$/.test(before) || !after.trim() || /^\s*\+/.test(after);
    if (isCharge && before.trim()) continue;
    parts.push(before);
    start = at + 1;
  }
  return [...parts, side.slice(start)].map((part) => part.trim());
};

/** Reads one substance; e- is an electron, for half reactions. */
const readSubstance = (
  part: string,
): { substance?: Substance; error?: string } => {
  const text = part.replace(STATE, "").replace(/\s+/g, "");
  const front = /^\d+(?=\D)/.exec(text)?.[0] ?? "";
  const bare = text.slice(front.length);
  const typed = Number(front) || 1;
  if (/^e(?:\^?[-−–]|⁻)$/.test(bare))
    return {
      substance: {
        text: "e^-",
        pretty: `e${asCharge(-1)}`,
        counts: {},
        charge: -1,
        typed,
      },
    };
  const { formula, error } = parseFormula(bare);
  if (!formula)
    return {
      error: error
        ? `${part}: ${error}`
        : "There is a plus sign with nothing beside it.",
    };
  return {
    substance: {
      text: bare,
      pretty: formula.pretty,
      counts: formula.counts,
      charge: formula.charge,
      typed,
    },
  };
};

/** Reads an equation such as Fe + O2 = Fe2O3. Numbers typed in front of the formulas are kept in `typed`. */
export const readEquation = (
  text: string,
): { equation?: Equation; error?: string } => {
  if (!text.trim()) return {};
  const sides = text.split(ARROW);
  if (sides.length === 1)
    return { error: "Put = or -> between the two sides." };
  if (sides.length > 2) return { error: "Use only one arrow or equals sign." };
  if (sides.some((side) => !side.trim()))
    return { error: "Add formulas on both sides." };
  const equation: Equation = { left: [], right: [] };
  for (const [index, side] of sides.entries()) {
    for (const part of splitSide(side)) {
      const { substance, error } = readSubstance(part);
      if (!substance) return { error };
      equation[index ? "right" : "left"].push(substance);
    }
  }
  const all = [...equation.left, ...equation.right];
  if (all.length > MAX_SUBSTANCES)
    return { error: `Use ${MAX_SUBSTANCES} formulas or fewer.` };
  return { equation };
};

/** Lists the elements of an equation in order of appearance. */
export const elementsOf = ({ left, right }: Equation): string[] => [
  ...new Set([...left, ...right].flatMap(({ counts }) => Object.keys(counts))),
];

/** Turns a count of atoms, which may be a decimal, into an exact fraction. */
const exact = (value: number): Rational =>
  parseRational(String(value)).value ?? ZERO;

/** Finds the independent ways to balance: a basis of the null space of the matrix, by Gauss-Jordan elimination. */
const nullSpace = (matrix: Rational[][], width: number): Rational[][] => {
  const rows = matrix.map((row) => [...row]);
  const pivots: number[] = [];
  for (let column = 0; column < width; column += 1) {
    const top = pivots.length;
    const found = rows.findIndex((row, at) => at >= top && row[column].top);
    if (found < 0) continue;
    [rows[top], rows[found]] = [rows[found], rows[top]];
    const pivot = rows[top][column];
    rows[top] = rows[top].map((value) => divide(value, pivot));
    rows.forEach((row, at) => {
      const factor = row[column];
      if (at === top || !factor.top) return;
      rows[at] = row.map((value, index) =>
        subtract(value, multiply(factor, rows[top][index])),
      );
    });
    pivots.push(column);
  }
  const free = Array.from({ length: width }, (_, index) => index).filter(
    (index) => !pivots.includes(index),
  );
  return free.map((column) =>
    Array.from({ length: width }, (_, index) => {
      if (index === column) return ONE;
      const row = pivots.indexOf(index);
      return row < 0 ? ZERO : subtract(ZERO, rows[row][column]);
    }),
  );
};

/** Scales fractions to the smallest whole numbers with the same ratio. */
const toWhole = (values: readonly Rational[]): bigint[] => {
  const shared = values.reduce(
    (total, { bottom }) => lcm(total, bottom),
    BigInt(1),
  );
  const whole = values.map(({ top, bottom }) => (top * shared) / bottom);
  const factor = whole.reduce((total, value) => hcf(total, value), BigInt(0));
  return factor ? whole.map((value) => value / factor) : whole;
};

/** Tries small mixtures of the independent answers and keeps those with only positive numbers, smallest first. */
const searchMixtures = (basis: readonly Rational[][]): number[][] => {
  const found = new Map<string, number[]>();
  const limit = basis.length > 2 ? 6 : MAX_FREE;
  /** Chooses a multiple for each independent answer in turn. */
  const visit = (index: number, sum: Rational[]): void => {
    if (index === basis.length) {
      if (sum.some(({ top }) => top <= BigInt(0))) return;
      const whole = toWhole(sum).map(Number);
      found.set(whole.join(), whole);
      return;
    }
    for (let times = 1; times <= limit; times += 1) {
      const factor = rational(BigInt(times));
      visit(
        index + 1,
        sum.map((value, at) => add(value, multiply(factor, basis[index][at]))),
      );
    }
  };
  if (basis.length <= 3)
    visit(
      0,
      basis[0].map(() => ZERO),
    );
  /** Adds up the numbers of one answer. */
  const total = (answer: readonly number[]): number =>
    answer.reduce((sum, value) => sum + value, 0);
  return [...found.values()]
    .sort((a, b) => total(a) - total(b))
    .slice(0, MAX_ANSWERS);
};

/** Joins names as "Fe and O". */
const list = (names: readonly string[]): string =>
  names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
    : (names[0] ?? "");

/** Balances an equation so that every element and the charge agree on both sides. */
export const balance = (text: string): EquationResult => {
  const { equation, error } = readEquation(text);
  if (!equation) return { error };
  const { left, right } = equation;
  const elements = elementsOf(equation);
  const lonely = elements.filter(
    (symbol) =>
      left.some(({ counts }) => counts[symbol]) !==
      right.some(({ counts }) => counts[symbol]),
  );
  if (lonely.length)
    return {
      equation,
      error: `${list(lonely)} ${lonely.length > 1 ? "are" : "is"} on one side only. Check the formulas or add what is missing.`,
    };
  const all = [...left, ...right];
  /** Builds one row of the matrix, with the right side counted as negative. */
  const row = (amount: (substance: Substance) => number): Rational[] =>
    all.map((substance, index) => {
      const value = exact(Math.abs(amount(substance)));
      const isNegative = index >= left.length !== amount(substance) < 0;
      return isNegative ? subtract(ZERO, value) : value;
    });
  const basis = nullSpace(
    [
      ...elements.map((symbol) => row(({ counts }) => counts[symbol] ?? 0)),
      row(({ charge }) => charge),
    ],
    all.length,
  );
  const hasCharge = all.some(({ charge }) => charge);
  if (!basis.length)
    return {
      equation,
      error: hasCharge
        ? "No numbers balance both the atoms and the charge. Check the charges, or add H+, OH-, H2O or e-."
        : "No numbers balance this equation. A substance is missing, or a formula is wrong.",
    };
  if (basis.length > 1) {
    // Atoms alone can't decide here, so numbers that the visitor typed count when they fit.
    const typed = all.map((substance) => substance.typed);
    if (checkBalance(equation, typed).every((row) => row.left === row.right))
      return {
        equation,
        answers: [
          toWhole(typed.map((value) => rational(BigInt(value)))).map(Number),
        ],
        isTyped: true,
      };
    const answers = searchMixtures(basis);
    return answers.length
      ? { equation, answers }
      : {
          equation,
          error:
            "This looks like several reactions in one. Balance them one at a time.",
        };
  }
  const whole = toWhole(basis[0]);
  const answer = whole.some((value) => value < BigInt(0))
    ? whole.map((value) => -value)
    : whole;
  if (answer.some((value) => value <= BigInt(0))) {
    const idle = all.filter((_, index) => answer[index] === BigInt(0));
    if (idle.length)
      return {
        equation,
        error: `${list(idle.map(({ pretty }) => pretty))} can't take part in this reaction. Leave it out or check the formula.`,
      };
    return {
      equation,
      error:
        "This only balances with a substance on the other side. Check which ones react and which ones form.",
    };
  }
  if (answer.some((value) => absolute(value) > BigInt(MAX_NUMBER)))
    return { equation, error: "The numbers get too large to be useful." };
  return { equation, answers: [answer.map(Number)] };
};

/** Writes a balanced equation, with plain characters for copying or small figures for reading. */
export const writeEquation = (
  { left, right }: Equation,
  answer: readonly number[],
  style: "text" | "pretty" = "pretty",
): string => {
  /** Writes one side; `offset` is where its numbers start. */
  const side = (substances: readonly Substance[], offset: number): string =>
    substances
      .map((substance, index) => {
        const number = answer[index + offset];
        return `${number === 1 ? "" : `${number} `}${substance[style]}`;
      })
      .join(" + ");
  return `${side(left, 0)} → ${side(right, left.length)}`;
};

/** Counts each element, and the charge if there is one, on both sides of a balanced equation. */
export const checkBalance = (
  equation: Equation,
  answer: readonly number[],
): { name: string; left: number; right: number }[] => {
  const { left, right } = equation;
  /** Adds up one side; `offset` is where its numbers start. */
  const sum = (
    substances: readonly Substance[],
    offset: number,
    amount: (substance: Substance) => number,
  ): number =>
    Number(
      substances
        .reduce(
          (total, substance, index) =>
            total + amount(substance) * answer[index + offset],
          0,
        )
        .toFixed(6),
    );
  /** Compares both sides for one element or the charge. */
  const compare = (name: string, amount: (s: Substance) => number) => ({
    name,
    left: sum(left, 0, amount),
    right: sum(right, left.length, amount),
  });
  return [
    ...elementsOf(equation).map((symbol) =>
      compare(symbol, ({ counts }) => counts[symbol] ?? 0),
    ),
    ...([...left, ...right].some(({ charge }) => charge)
      ? [compare("Charge", ({ charge }) => charge)]
      : []),
  ];
};
