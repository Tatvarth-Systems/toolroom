import { ZxcvbnFactory, type MatchExtended } from "@zxcvbn-ts/core";
import {
  adjacencyGraphs,
  dictionary as common,
} from "@zxcvbn-ts/language-common";
import { dictionary as english, translations } from "@zxcvbn-ts/language-en";

import { levelFromBits, type StrengthLevel } from "./guess-time";
import { INDIAN_WORDS } from "./indian-words";

/** Something in a password that helps an attacker, and the part it is about. */
export type Weakness = { part: string; text: string };

export type Strength = {
  level: StrengthLevel;
  /**
   * How the password was judged: as "random" characters when no pattern explains it, as a
   * "phrase" of words from a list, or as something a person "made" up.
   */
  kind: "random" | "phrase" | "made";
  /** Seconds to guess the password in four situations, slowest first. */
  seconds: {
    onlineLimited: number;
    online: number;
    slowHash: number;
    fastHash: number;
  };
  weaknesses: Weakness[];
};

const OWN_WORDS = "userInputs";
/** Most characters looked at; zxcvbn stops looking for patterns there too. */
const MAX_CHECKED = 256;

const factory = new ZxcvbnFactory({
  translations,
  graphs: adjacencyGraphs,
  dictionary: { ...common, ...english, "words-in": [...INDIAN_WORDS] },
});

/** Says in plain words what a dictionary match gives away. */
const describeWord = (match: MatchExtended): string => {
  const source = String(match.dictionaryName);
  const twist = match.l33t
    ? " Swapping letters for look-alikes such as @ for a doesn't help; guessing programs try that too."
    : match.reversed
      ? " Writing it backwards doesn't help; guessing programs try that too."
      : "";
  if (source === OWN_WORDS)
    return `This is a word about you, which people who know you try first.${twist}`;
  if (source.startsWith("passwords"))
    return `This is on lists of common passwords, which are always tried first.${twist}`;
  if (/names/.test(source)) return `This is a common name.${twist}`;
  return `This is a common word or name.${twist}`;
};

/** Turns one match into a weakness, or nothing when the part has no pattern. */
const describeMatch = (match: MatchExtended): string | undefined => {
  switch (match.pattern) {
    case "dictionary":
      // One or two letters of a longer password match something by chance.
      return match.token.length > 2 ? describeWord(match) : undefined;
    case "wordSequence":
      return "These words follow each other in a well-known order.";
    case "spatial":
      return "These keys are next to each other on the keyboard.";
    case "repeat":
      return "This repeats the same characters.";
    case "sequence":
      return "This is a run of letters or digits in order.";
    case "date":
      return "This is a date. There are only about 37,000 days in a century.";
    case "regex":
      return "This looks like a year.";
    default:
      return undefined;
  }
};

/** Guesses per second in each situation; the same figures zxcvbn uses. */
const RATES = {
  onlineLimited: 100 / 3600,
  online: 10,
  slowHash: 1e4,
  fastHash: 1e10,
} as const;

/** Returns how many different characters somebody would have to try at each place. */
const alphabetSize = (password: string): number =>
  (/[a-z]/.test(password) ? 26 : 0) +
  (/[A-Z]/.test(password) ? 26 : 0) +
  (/\d/.test(password) ? 10 : 0) +
  (/[ -/:-@[-`{-~]/.test(password) ? 33 : 0) +
  (/[^ -~]/.test(password) ? 100 : 0);

/** Grades a password that a person made up, from the power of ten of the guesses it takes. */
const levelFromGuesses = (guessesLog10: number): StrengthLevel => {
  if (guessesLog10 < 6) return 0;
  if (guessesLog10 < 10) return 1;
  if (guessesLog10 < 14) return 2;
  return guessesLog10 < 18 ? 3 : 4;
};

/** Three or more plain words with something between them, and perhaps a digit. */
const PHRASE = /^\p{L}{2,}\d?(?:[-_. ]+\p{L}{2,}\d?){2,}$/u;
/** Words in the list that most passphrase generators use, ours included. */
const PHRASE_WORDS = 7776;

/** Estimates how hard a password is to guess and lists what makes it easier. */
export const checkStrength = (
  text: string,
  ownWords: readonly string[] = [],
): Strength => {
  const password = text.slice(0, MAX_CHECKED);
  const { guessesLog10, sequence } = factory.check(password, [...ownWords]);
  const found = sequence.flatMap((match) => {
    const text = describeMatch(match);
    return text ? [{ part: match.token, text }] : [];
  });
  const explained = found.reduce((sum, { part }) => sum + part.length, 0);
  // zxcvbn counts 10 guesses for each character it can't explain, far too few for a random
  // password. When hardly anything is explained, count the characters really in use.
  // It also counts separators in a phrase as if they were secret, so phrases go by their words.
  const kind = PHRASE.test(password)
    ? "phrase"
    : explained < password.length / 3
      ? "random"
      : "made";
  const power = {
    phrase: () =>
      Math.min(
        guessesLog10,
        (password.match(/\p{L}+/gu)?.length ?? 0) * Math.log10(PHRASE_WORDS),
      ),
    random: () =>
      Math.max(
        guessesLog10,
        [...password].length * Math.log10(alphabetSize(password)),
      ),
    made: () => guessesLog10,
  }[kind]();
  // Every word of a phrase is a common word, so naming them one by one helps nobody.
  const weaknesses = kind === "phrase" ? [] : found;
  if (
    kind === "made" &&
    /^\p{L}{3,}[^\p{L}]{1,6}$/u.test(password) &&
    !found.some(({ part }) => part === password)
  )
    weaknesses.push({
      part: password.replace(/^\p{L}+/u, ""),
      text: "A word followed by a few digits or symbols is the most common shape of all, so this ending adds little.",
    });
  const guesses = 10 ** power / 2;
  return {
    level:
      kind === "made"
        ? levelFromGuesses(power)
        : levelFromBits(power * Math.log2(10)),
    kind,
    seconds: {
      onlineLimited: guesses / RATES.onlineLimited,
      online: guesses / RATES.online,
      slowHash: guesses / RATES.slowHash,
      fastHash: guesses / RATES.fastHash,
    },
    weaknesses,
  };
};
