import { diffArrays } from "diff";

import { BREAK } from "./words";

export type CompareInput = {
  /** The words of each page. */
  before: readonly (readonly string[])[];
  after: readonly (readonly string[])[];
  ignoreCase: boolean;
};

/** A stretch of words, counted through the whole file. The second number is the first word after it. */
export type Stretch = readonly [number, number];

/** A place where the files differ. One of the stretches can be empty. */
export type Change = { before: Stretch; after: Stretch };

/** Two pages that belong together, or one that the other file doesn't have. */
export type PagePair = { before?: number; after?: number };

export type Comparison = {
  changes: Change[];
  pairs: PagePair[];
  /** The files are so different that only pages in the same place were compared. */
  isRough: boolean;
};

/** Milliseconds after which a comparison gives up: for the whole file, and for a single page. */
const LIMITS = { file: 10_000, page: 1_000 };

/** Longest word that is swallowed when it stands alone between two changes. */
const LITTLE = 3;

/** Brings a word into the form in which it is compared. */
const keyOf = (word: string, ignoreCase: boolean): string => {
  const key = word
    .normalize("NFKC")
    .replaceAll(BREAK, "")
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[‐‑‒–—−]/g, "-");
  return ignoreCase ? key.toLowerCase() : key;
};

/** Finds the changes between two lists of words, counted from given places. Gives nothing when it takes too long. */
const diffWords = (
  before: readonly string[],
  after: readonly string[],
  timeout: number,
  [left, right]: readonly [number, number] = [0, 0],
): Change[] | undefined => {
  const parts = diffArrays([...before], [...after], { timeout });
  if (!parts) return undefined;
  const changes: Change[] = [];
  let [a, b] = [left, right];
  let isOpen = false;
  for (const { added, removed, count } of parts) {
    if (!added && !removed) {
      [a, b] = [a + count, b + count];
      isOpen = false;
      continue;
    }
    const last = isOpen ? changes.pop() : undefined;
    const [startA, startB] = [last?.before[0] ?? a, last?.after[0] ?? b];
    if (removed) a += count;
    else b += count;
    changes.push({ before: [startA, a], after: [startB, b] });
    isOpen = true;
  }
  return changes;
};

/** Whether only spaces or the hyphens of broken words differ, which says nothing about the text. */
const isEcho = (before: readonly string[], after: readonly string[]) => {
  const [a, b] = [before, after].map((words) => words.join(""));
  /** Leaves out the marks for broken words. */
  const tidy = (text: string) => text.replaceAll(BREAK, "");
  if (tidy(a) === tidy(b)) return true;
  if (!a.includes(BREAK) && !b.includes(BREAK)) return false;
  return tidy(a).replace(/-/g, "") === tidy(b).replace(/-/g, "");
};

/** Joins changes that only a little word keeps apart, since they read as one. */
const joinChanges = (
  changes: readonly Change[],
  words: readonly string[],
): Change[] => {
  const joined: Change[] = [];
  for (const change of changes) {
    const last = joined.at(-1);
    const isNear =
      last &&
      change.before[0] - last.before[1] === 1 &&
      words[last.before[1]].length <= LITTLE &&
      // Both sides have to go on, or an added word would drag its neighbour along.
      [last, change].every(
        ({ before, after }) => before[0] < before[1] && after[0] < after[1],
      );
    if (isNear)
      joined[joined.length - 1] = {
        before: [last.before[0], change.before[1]],
        after: [last.after[0], change.after[1]],
      };
    else joined.push(change);
  }
  return joined;
};

/** Lists for each word the page it is on. */
const pagesOf = (pages: CompareInput["before"]): number[] =>
  pages.flatMap((words, page) => words.map(() => page));

/** Finds the pages that belong together by the words they share. */
const pairPages = (
  { before, after }: CompareInput,
  changes: readonly Change[],
): PagePair[] => {
  const [left, right] = [pagesOf(before), pagesOf(after)];
  const shared = before.map(() => new Map<number, number>());
  let [a, b] = [0, 0];
  for (const change of [
    ...changes,
    {
      before: [left.length, left.length],
      after: [right.length, right.length],
    } as const,
  ]) {
    for (; a < change.before[0] && b < change.after[0]; a += 1, b += 1) {
      const counts = shared[left[a]];
      counts.set(right[b], (counts.get(right[b]) ?? 0) + 1);
    }
    [a, b] = [change.before[1], change.after[1]];
  }
  const pairs: PagePair[] = [];
  let [nextLeft, nextRight] = [0, 0];
  /** Adds the pages up to a pair. Those without words in common go together by their order. */
  const fill = (toLeft: number, toRight: number) => {
    const most = Math.max(toLeft - nextLeft, toRight - nextRight);
    for (let step = 0; step < most; step += 1)
      pairs.push({
        ...(nextLeft + step < toLeft && { before: nextLeft + step }),
        ...(nextRight + step < toRight && { after: nextRight + step }),
      });
  };
  shared.forEach((counts, page) => {
    const [best] = [...counts]
      .filter(([other]) => other >= nextRight)
      .sort((x, y) => y[1] - x[1]);
    if (!best) return;
    // A page that was split belongs to the one that shares most of its words.
    const rival = shared.findIndex(
      (others, index) => index > page && (others.get(best[0]) ?? 0) > best[1],
    );
    if (rival >= 0) return;
    fill(page, best[0]);
    pairs.push({ before: page, after: best[0] });
    [nextLeft, nextRight] = [page + 1, best[0] + 1];
  });
  fill(before.length, after.length);
  return pairs;
};

/** Finds what was added, removed or changed between the words of two files. */
export const compareWords = async (
  input: CompareInput,
): Promise<Comparison> => {
  const { before, after, ignoreCase } = input;
  /** Lists the words of all pages in the form in which they are compared. */
  const flatten = (pages: CompareInput["before"]) =>
    pages.flatMap((words) => words.map((word) => keyOf(word, ignoreCase)));
  const [a, b] = [flatten(before), flatten(after)];
  let changes = diffWords(a, b, LIMITS.file);
  const isRough = !changes;
  if (!changes) {
    changes = [];
    let [left, right] = [0, 0];
    for (
      let page = 0;
      page < Math.max(before.length, after.length);
      page += 1
    ) {
      const [toLeft, toRight] = [
        left + (before[page]?.length ?? 0),
        right + (after[page]?.length ?? 0),
      ];
      changes.push(
        ...(diffWords(
          a.slice(left, toLeft),
          b.slice(right, toRight),
          LIMITS.page,
          [left, right],
        ) ?? [{ before: [left, toLeft], after: [right, toRight] } as Change]),
      );
      [left, right] = [toLeft, toRight];
    }
  }
  const [rawBefore, rawAfter] = [before.flat(), after.flat()];
  const real = joinChanges(changes, a).filter(
    (change) =>
      !isEcho(
        rawBefore.slice(...change.before),
        rawAfter.slice(...change.after),
      ),
  );
  return {
    changes: real,
    pairs: isRough
      ? Array.from(
          { length: Math.max(before.length, after.length) },
          (_, page) => ({
            ...(page < before.length && { before: page }),
            ...(page < after.length && { after: page }),
          }),
        )
      : pairPages(input, changes),
    isRough,
  };
};
