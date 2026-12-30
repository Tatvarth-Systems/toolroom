import { randomIndex, shuffle } from "@/tools/developer/_kit/random";
import { lineKey, splitLines } from "@/tools/text/_kit/lines";

/** Reads one entry per line, trimmed and without blanks; with `unique`, a name entered twice counts once. */
export const readEntries = (
  text: string,
  unique: boolean,
): { entries: string[]; duplicates: number } => {
  const lines = splitLines(text)
    .map((line) => line.trim())
    .filter(Boolean);
  if (!unique) return { entries: lines, duplicates: 0 };
  const seen = new Set<string>();
  const entries = lines.filter((line) => {
    const key = lineKey(line, { ignoreCase: true, trim: true });
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { entries, duplicates: lines.length - entries.length };
};

/** Draws winners and, after them, backup winners, all different, every entry equally likely. */
export const pickWinners = (
  entries: readonly string[],
  winners: number,
  backups: number,
  pick: (max: number) => number = randomIndex,
): { winners: string[]; backups: string[] } => {
  const order = shuffle(entries, pick);
  const first = Math.min(winners, order.length);
  return {
    winners: order.slice(0, first),
    backups: order.slice(first, first + backups),
  };
};

export type GroupBy = "groups" | "size";

/** Shuffles the entries and deals them into groups whose sizes differ by at most one. */
export const makeGroups = (
  entries: readonly string[],
  by: GroupBy,
  value: number,
  pick: (max: number) => number = randomIndex,
): string[][] => {
  if (!entries.length || value < 1) return [];
  const count =
    by === "groups"
      ? Math.min(value, entries.length)
      : Math.ceil(entries.length / value);
  const groups: string[][] = Array.from({ length: count }, () => []);
  shuffle(entries, pick).forEach((entry, index) =>
    groups[index % count].push(entry),
  );
  return groups;
};
