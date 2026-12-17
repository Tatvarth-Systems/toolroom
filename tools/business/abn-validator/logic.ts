/** The most numbers checked in one go; enough for a large supplier list without freezing the page. */
export const MAX_ABNS = 5000;

/** Position weights published by the Australian Business Register. */
const WEIGHTS = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19] as const;
const MODULUS = 89;

export type AbnRow = {
  /** As pasted when it can't be an ABN, otherwise spaced the official way: 51 824 753 556. */
  abn: string;
  valid: boolean;
  /** The nine digits after the two check digits, spaced like an ACN. */
  lastNine?: string;
  /** What is wrong, in plain words. */
  problem?: string;
  /** The ABN a company would have if it is built from the nine digits given. */
  suggestion?: string;
  /** True when the same number appeared earlier in the list. */
  repeated: boolean;
};

export type AbnReport = {
  rows: readonly AbnRow[];
  validCount: number;
  repeatedCount: number;
  /** How many entries were left out because the list was too long. */
  skipped: number;
};

/** Spaces eleven digits as 2-3-3-3 and nine digits as 3-3-3. */
export const spaced = (digits: string): string =>
  digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/** Runs the Register's check: take 1 from the first digit, weight and add, then divide by 89. */
export const passesCheck = (digits: string): boolean =>
  /^[1-9]\d{10}$/.test(digits) &&
  WEIGHTS.reduce(
    (sum, weight, index) =>
      sum + weight * (Number(digits[index]) - (index === 0 ? 1 : 0)),
    0,
  ) %
    MODULUS ===
    0;

/** Puts the two check digits in front of nine digits, the way most company ABNs are built from an ACN. */
export const abnFromNine = (nine: string): string => {
  const sum = WEIGHTS.slice(2).reduce(
    (total, weight, index) => total + weight * Number(nine[index]),
    0,
  );
  return `${MODULUS - (sum % MODULUS) + 10}${nine}`;
};

/** Says what is wrong with a number that isn't eleven good digits. */
const findProblem = (cleaned: string): string => {
  if (/\D/.test(cleaned)) return "An ABN has only digits";
  if (cleaned.length === 9)
    return "This has 9 digits, the length of a company number (ACN). An ABN has 11";
  if (cleaned.length !== 11)
    return `This has ${cleaned.length} ${cleaned.length === 1 ? "digit" : "digits"}. An ABN has 11`;
  if (cleaned.startsWith("0")) return "An ABN can't start with 0";
  return "The check digits don't match. A digit is wrong, or two are swapped";
};

/** Checks one entry. */
export const checkAbn = (entry: string): Omit<AbnRow, "repeated"> => {
  const cleaned = entry.replace(/^\s*abn\b/i, "").replace(/[\s.:-]/g, "");
  if (passesCheck(cleaned)) {
    return {
      abn: spaced(cleaned),
      valid: true,
      lastNine: spaced(cleaned.slice(2)),
    };
  }
  return {
    abn: /^\d+$/.test(cleaned) ? spaced(cleaned) : entry.trim(),
    valid: false,
    problem: findProblem(cleaned),
    suggestion: /^\d{9}$/.test(cleaned)
      ? spaced(abnFromNine(cleaned))
      : undefined,
  };
};

/** Checks every ABN in a pasted list and marks the repeats. */
export const checkAbnList = (text: string): AbnReport => {
  const entries = text
    .split(/[\n\r,;\t]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const rows = entries.slice(0, MAX_ABNS).map((entry) => {
    const result = checkAbn(entry);
    const repeated = seen.has(result.abn);
    seen.add(result.abn);
    return { ...result, repeated };
  });
  return {
    rows,
    validCount: rows.filter((row) => row.valid).length,
    repeatedCount: rows.filter((row) => row.repeated).length,
    skipped: Math.max(0, entries.length - MAX_ABNS),
  };
};
