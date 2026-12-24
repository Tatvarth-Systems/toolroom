import { toHex, utf8Encode } from "@/tools/developer/_kit/bytes";
import { randomString } from "@/tools/developer/_kit/random";
import { findMentions } from "@/tools/social/_kit/tags";

import type { Comment } from "./read-comments";

export type Rules = {
  /** Words of which a comment needs at least one; none means any comment counts. */
  words: readonly string[];
  /** How many different accounts a comment has to mention. */
  tags: number;
  /** Accounts that can't win, such as the host's own. */
  excluded: readonly string[];
  /** Counts every comment as a chance instead of every person. */
  perComment: boolean;
};

export type Reason = "excluded" | "words" | "tags" | "repeat";

export type Person = { key: string; name: string; chances: number };

export type Field = {
  people: Person[];
  chances: number;
  leftOut: (Comment & { reason: Reason })[];
};

/** Brings a name to the form in which two spellings count as one account. */
export const nameKey = (name: string): string =>
  name.trim().replace(/^@/, "").normalize("NFC").toLowerCase();

/** Splits a typed list at commas and line breaks. */
export const readList = (text: string): string[] =>
  text
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

/** Says whether a text has a word or phrase that isn't part of a longer word. */
const hasWord = (text: string, word: string): boolean =>
  new RegExp(
    `(?<![\\p{L}\\p{M}\\p{N}_])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{M}\\p{N}_])`,
    "iu",
  ).test(text);

/** Applies the rules to all comments and gathers who takes part and with how many chances. */
export const gatherPeople = (
  comments: readonly Comment[],
  rules: Rules,
): Field => {
  const excluded = new Set(rules.excluded.map(nameKey));
  const people = new Map<string, Person>();
  const seen = new Set<string>();
  const leftOut: Field["leftOut"] = [];

  /** Finds the first rule that a comment breaks. */
  const problem = ({ name, text }: Comment): Reason | undefined => {
    const key = nameKey(name);
    if (excluded.has(key)) return "excluded";
    if (
      rules.words.length > 0 &&
      !rules.words.some((word) => hasWord(text, word))
    )
      return "words";
    if (rules.tags > 0) {
      const tagged = new Set(findMentions(text).map(({ tag }) => nameKey(tag)));
      tagged.delete(key);
      for (const account of excluded) tagged.delete(account);
      if (tagged.size < rules.tags) return "tags";
    }
    if (people.has(key)) {
      // The same words again are a repeat, but a bare name listed twice is two chances.
      const same = text && seen.has(`${key}\n${text.toLowerCase()}`);
      if (!rules.perComment || same) return "repeat";
    }
    return undefined;
  };

  for (const comment of comments) {
    const reason = problem(comment);
    if (reason) {
      leftOut.push({ ...comment, reason });
      continue;
    }
    const key = nameKey(comment.name);
    seen.add(`${key}\n${comment.text.toLowerCase()}`);
    const person = people.get(key);
    if (person) person.chances += 1;
    else people.set(key, { key, name: comment.name, chances: 1 });
  }
  return {
    people: [...people.values()],
    chances: [...people.values()].reduce(
      (sum, { chances }) => sum + chances,
      0,
    ),
    leftOut,
  };
};

/** Computes the SHA-256 of a text as hex digits. */
const sha256 = async (text: string): Promise<string> =>
  toHex(
    new Uint8Array(await crypto.subtle.digest("SHA-256", utf8Encode(text))),
  );

// Letters and digits that can't be mistaken for each other when read aloud.
const CODE_LETTERS = [..."ABCDEFGHJKMNPQRSTUVWXYZ23456789"];

/** Makes a random draw code of 16 characters, such as "K7QF-29XM-WB4T-HR6N". */
export const makeCode = (): string =>
  (randomString(CODE_LETTERS, 16).match(/.{4}/g) ?? []).join("-");

export type Draw = {
  winners: string[];
  backups: string[];
  /** A short fingerprint of the people and their chances. */
  list: string;
};

/**
 * Draws winners from a code. Every chance gets the SHA-256 of the code, the name and its number,
 * and the lowest values win. The same code and people always give the same result, in any order.
 */
export const drawWinners = async (
  people: readonly Person[],
  code: string,
  winners: number,
  backups: number,
): Promise<Draw> => {
  const ranked = await Promise.all(
    people.map(async ({ key, name, chances }) => {
      const values = await Promise.all(
        Array.from({ length: chances }, (_, index) =>
          sha256(`${code}\n${key}\n${index + 1}`),
        ),
      );
      return {
        name,
        value: values.reduce((best, value) => (value < best ? value : best)),
      };
    }),
  );
  ranked.sort((a, b) => (a.value < b.value ? -1 : 1));
  const names = ranked.map(({ name }) => name);
  const list = await sha256(
    people
      .map(({ key, chances }) => `${key}\t${chances}`)
      .sort()
      .join("\n"),
  );
  return {
    winners: names.slice(0, winners),
    backups: names.slice(winners, winners + backups),
    list: list.slice(0, 12),
  };
};
