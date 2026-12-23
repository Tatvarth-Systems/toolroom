import { assemble } from "../_kit/assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { readStructure } from "../_kit/structure";
import { partName, type Part } from "./parts";

export type SplitInput = {
  source: Source;
  /** Name of the original file, for naming the parts. */
  original: string;
} & ({ parts: readonly Part[] } | { limit: number });

/** Finds the largest count from 1 to `most` that fits, testing few of them. At least 1 is always given. */
export const largestFit = async <T>(
  most: number,
  attempt: (count: number) => Promise<{ fits: boolean; made: T }>,
  guess = 1,
): Promise<{ count: number; made: T }> => {
  let best: { count: number; made: T } | undefined;
  let low = 1;
  let high = most;
  let next = Math.min(Math.max(1, guess), most);
  while (low <= high) {
    const { fits, made } = await attempt(next);
    if (fits || next === 1) best = { count: next, made };
    if (fits) low = next + 1;
    else high = next - 1;
    // Doubles while everything fits, then halves the gap.
    next =
      fits && high === most
        ? Math.min(high, next * 2)
        : Math.floor((low + high) / 2);
  }
  return best!;
};

/** Splits a file into the given parts, or into parts that each stay under a size. */
export const splitPdf = async (
  input: SplitInput,
  report?: Report,
): Promise<OutputFile[]> => {
  const structure = readStructure(await openDocument(input.source));
  const count = structure.pages.length;
  /** Builds the file for some pages. */
  const build = async (pages: readonly number[]) =>
    saveDocument(
      await assemble(
        [structure],
        pages.map((page) => ({ source: 0, page })),
      ),
    );

  const files: OutputFile[] = [];
  if ("parts" in input) {
    for (const { name, pages } of input.parts) {
      report?.(files.length, input.parts.length);
      files.push({ name, data: await build(pages) });
    }
    return files;
  }

  let guess = 1;
  for (let start = 0; start < count;) {
    report?.(start, count);
    const part = await largestFit(
      count - start,
      async (length) => {
        const made = await build(
          Array.from({ length }, (_, index) => start + index),
        );
        return { fits: made.byteLength <= input.limit, made };
      },
      guess,
    );
    const pages = Array.from(
      { length: part.count },
      (_, index) => start + index,
    );
    files.push({ name: partName(input.original, pages), data: part.made });
    guess = part.count;
    start += part.count;
  }
  return files;
};
