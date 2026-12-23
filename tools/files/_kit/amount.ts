import { formatCount } from "@/tools/data/_table/format";

/** Returns "1 file" or "12,000 files": a count that may be large, with its noun. */
export const amountOf = (count: number, noun: string): string =>
  `${formatCount(count)} ${count === 1 ? noun : `${noun}s`}`;
