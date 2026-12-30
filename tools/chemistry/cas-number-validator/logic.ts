import { REAGENTS } from "../_kit/reagents";

const NAMES = new Map(REAGENTS.map(({ cas, name }) => [cas, name]));

/** Works out the last digit: the digits before it, counted from the right, times 1, 2, 3 and so on. */
export const checkDigit = (digits: string): number =>
  [...digits]
    .reverse()
    .reduce((sum, digit, index) => sum + Number(digit) * (index + 1), 0) % 10;

/** Writes the digits of a CAS number with its hyphens. */
const withHyphens = (digits: string): string =>
  `${digits.slice(0, -3)}-${digits.slice(-3, -1)}-${digits.slice(-1)}`;

export type CasResult = {
  /** What was typed. */
  typed: string;
  /** The number with plain hyphens and no leading zeros. */
  number: string;
  state: "valid" | "wrong" | "unreadable";
  note: string;
  name?: string;
  /** Digit that would fit. */
  expected?: number;
};

/** Finds valid numbers one swap of neighbouring digits away, a common slip in typing. */
export const swaps = (digits: string): string[] => {
  const found = new Set<string>();
  for (let at = 0; at < digits.length - 1; at += 1) {
    const other =
      digits.slice(0, at) + digits[at + 1] + digits[at] + digits.slice(at + 2);
    if (
      other !== digits &&
      other[0] !== "0" &&
      checkDigit(other.slice(0, -1)) === Number(other.at(-1))
    )
      found.add(withHyphens(other));
  }
  return [...found];
};

/** Checks one CAS number, with hyphens or without. */
export const checkCas = (text: string): CasResult => {
  const typed = text.trim();
  const plain = typed.replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s/g, "");
  const match =
    /^0*(\d{2,7})-(\d{2})-(\d)$/.exec(plain) ??
    /^0*(\d{2,7})(\d{2})(\d)$/.exec(plain);
  if (!match || match[1].startsWith("0"))
    return {
      typed,
      number: "",
      state: "unreadable",
      note: "Not in the form of a CAS number: 2 to 7 digits, 2 digits and 1 digit",
    };
  const body = match[1] + match[2];
  const number = `${match[1]}-${match[2]}-${match[3]}`;
  const expected = checkDigit(body);
  if (expected === Number(match[3]))
    return {
      typed,
      number,
      state: "valid",
      note: "Check digit fits",
      name: NAMES.get(number),
      expected,
    };
  const known = swaps(body + match[3]).filter((other) => NAMES.has(other));
  return {
    typed,
    number,
    state: "wrong",
    note: known.length
      ? `Check digit should be ${expected}. Did you mean ${known.map((other) => `${other} (${NAMES.get(other)})`).join(" or ")}?`
      : `Check digit should be ${expected}, not ${match[3]}`,
    expected,
  };
};

const IN_TEXT =
  /(?<![\d-])\d{2,7}[-\u2010-\u2015\u2212]\d{2}[-\u2010-\u2015\u2212]\d(?![\d-])/g;

/** Most numbers checked at once. */
export const MOST = 5000;

/**
 * Checks a pasted list. A line with numbers in it gives those numbers, so names and other columns
 * may stay; any other line is checked as it is.
 */
export const checkList = (
  text: string,
): { results: (CasResult & { repeats: number })[]; skipped: number } => {
  const entries = text
    .split(/\n/)
    .filter((line) => line.trim())
    .flatMap((line) => line.match(IN_TEXT) ?? line.split(/[,;\t]/))
    .filter((entry) => entry.trim());
  const seen = new Map<string, CasResult & { repeats: number }>();
  for (const entry of entries.slice(0, MOST)) {
    const result = checkCas(entry);
    const key = result.number || result.typed;
    const known = seen.get(key);
    if (known) known.repeats += 1;
    else seen.set(key, { ...result, repeats: 1 });
  }
  return {
    results: [...seen.values()],
    skipped: Math.max(0, entries.length - MOST),
  };
};
