import {
  cleanText,
  inspectText,
  type FindingKind,
} from "@/tools/developer/unicode-inspector/logic";

import { removeExtraSpaces } from "../remove-extra-spaces/logic";
import { stripMarkdown } from "./markdown";

export type CleanStep =
  | "invisible"
  | "spaces"
  | "punctuation"
  | "markdown"
  | "emoji"
  | "accents"
  | "nonAscii"
  | "tidy";

export type CleanerOptions = Record<CleanStep, boolean>;

export const DEFAULT_CLEANER_OPTIONS: CleanerOptions = {
  invisible: true,
  spaces: true,
  punctuation: true,
  markdown: true,
  emoji: false,
  accents: false,
  nonAscii: false,
  tidy: true,
};

/** What a step changed, for the summary under the result. */
export type CleanChange = { step: CleanStep; count: number };

/**
 * An emoji with any skin tone, variation selector or joined parts, or a flag. Plain ©, ® and
 * digits are not matched; a keycap such as 1️⃣ loses only its emoji marks and keeps the digit.
 */
const EMOJI =
  /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\u{FE0F}|\p{Emoji_Modifier_Base}\p{Emoji_Modifier})(?:\p{Emoji_Modifier}|\u{FE0F}|[\u{E0020}-\u{E007F}]|\u{200D}(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\u{FE0F}?))*|\p{Regional_Indicator}+|\u{FE0F}?\u{20E3}/gu;

/** Latin letters that don't break apart into a base letter and an accent. */
const LETTER_SWAPS: Readonly<Record<string, string>> = {
  ß: "ss",
  æ: "ae",
  Æ: "AE",
  œ: "oe",
  Œ: "OE",
  ø: "o",
  Ø: "O",
  đ: "d",
  Đ: "D",
  ł: "l",
  Ł: "L",
  ı: "i",
};

/** Latin letters with accents or special forms; other scripts' marks are never touched. */
const ACCENTED = /[\u00C0-\u024F\u1E00-\u1EFF]/g;

/** Replaces accented Latin letters with plain ones: café → cafe, Ångström → Angstrom. */
export const removeAccents = (
  text: string,
): { text: string; count: number } => {
  let count = 0;
  // Put accents typed as marks of their own, as in file names from a Mac, into their letters first.
  const joined = text.replace(
    /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF][\u0300-\u036f]+/g,
    (letter) => {
      const whole = letter.normalize("NFC");
      const bare = whole.replace(/[\u0300-\u036f]/g, "");
      if (bare !== whole && !/[\u00C0-\u024F\u1E00-\u1EFF]/.test(bare)) count++;
      return bare;
    },
  );
  const result = joined.replace(ACCENTED, (char) => {
    const plain =
      LETTER_SWAPS[char] ??
      char.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (plain !== char) count++;
    return plain;
  });
  return { text: result, count };
};

/** Counts and applies a regular-expression removal. */
const removeAll = (
  text: string,
  pattern: RegExp,
): { text: string; count: number } => {
  let count = 0;
  const result = text.replace(pattern, () => {
    count++;
    return "";
  });
  return { text: result, count };
};

/** Characters the Unicode Inspector reports for each of its cleaning steps. */
const INSPECTOR_KINDS: Partial<Record<CleanStep, readonly FindingKind[]>> = {
  invisible: ["invisible", "direction", "control"],
  spaces: ["space"],
  punctuation: ["punctuation"],
};

/** Runs the chosen cleaning steps in a fixed order and lists how much each one changed. */
export const cleanUpText = (
  text: string,
  options: CleanerOptions,
): { text: string; changes: CleanChange[] } => {
  const changes: CleanChange[] = [];
  let result = text;

  // Before the invisible characters go, as they hold joined emoji and some flags together.
  if (options.emoji) {
    const done = removeAll(result, EMOJI);
    result = done.text;
    changes.push({ step: "emoji", count: done.count });
  }

  if (options.invisible || options.spaces || options.punctuation) {
    const inspection = inspectText(result);
    for (const [step, kinds] of Object.entries(INSPECTOR_KINDS) as [
      CleanStep,
      readonly FindingKind[],
    ][]) {
      if (!options[step]) continue;
      const count = inspection.findings
        .filter((finding) => kinds.includes(finding.kind))
        .reduce((sum, finding) => sum + finding.count, 0);
      changes.push({ step, count });
    }
    result = cleanText(inspection.segments, {
      invisible: options.invisible,
      spaces: options.spaces,
      punctuation: options.punctuation,
      lookalikes: false,
      compose: false,
    });
  }

  const steps: [
    CleanStep,
    (value: string) => { text: string; count: number },
  ][] = [
    ["markdown", stripMarkdown],
    ["accents", removeAccents],
    ["nonAscii", (value) => removeAll(value, /[^\0-\x7f]/gu)],
  ];
  for (const [step, run] of steps) {
    if (!options[step]) continue;
    const done = run(result);
    result = done.text;
    changes.push({ step, count: done.count });
  }

  if (options.tidy) {
    const tidied = removeExtraSpaces(result, {
      collapse: true,
      trim: true,
      specialSpaces: false,
      beforePunctuation: false,
      blankLines: "single",
    });
    result = tidied.text;
    changes.push({ step: "tidy", count: tidied.removed });
  }

  return { text: result, changes };
};
