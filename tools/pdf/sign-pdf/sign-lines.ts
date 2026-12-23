/** Words that stand next to a place for a signature. */
const WORDS =
  /\b(signature|sign here|signed (by|for)|(authori[sz]ed )?signatory|applicant'?s? sign)\b|हस्ताक्षर|unterschrift|\bfirma\b/i;

/** Longest line that can be a label. Anything longer is running text that speaks about signing. */
const LONGEST = 45;

/** Whether some lines of a page look like a place to sign. */
export const findSignLines = (lines: readonly string[]): boolean =>
  lines.some((line) => line.length <= LONGEST && WORDS.test(line));
