import { amountOf } from "../_kit/amount";
import type { PlacedFile } from "../_kit/types";
import { dateText } from "../folder-to-file-list/logic";

export type State = "missing" | "different" | "moved" | "extra" | "same";

/** One file of either folder, or a pair of them, by their places in the lists. */
export type Row = {
  state: State;
  /** Where it is, without the folder around everything. */
  path: string;
  movedTo?: string;
  left?: number;
  right?: number;
};

export const STATES: readonly { state: State; label: string }[] = [
  { state: "missing", label: "Missing in the second" },
  { state: "different", label: "Different" },
  { state: "moved", label: "Moved or renamed" },
  { state: "extra", label: "Only in the second" },
  { state: "same", label: "Same" },
];

const LABELS = new Map(STATES.map(({ state, label }) => [state, label]));
const ORDER = new Map(STATES.map(({ state }, index) => [state, index]));
const names = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

export const HEADERS = [
  "Result",
  "File",
  "Bytes in the first",
  "Bytes in the second",
  "Changed in the first",
  "Changed in the second",
  "Note",
];

/** Counts the rows of each kind. */
export const countStates = (rows: readonly Row[]): Record<State, number> => {
  const counts = { missing: 0, different: 0, moved: 0, extra: 0, same: 0 };
  for (const { state } of rows) counts[state] += 1;
  return counts;
};

/** Writes the rows as a table, with what needs attention first. */
export const tableRows = (
  rows: readonly Row[],
  left: readonly PlacedFile[],
  right: readonly PlacedFile[],
): string[][] =>
  [...rows]
    .sort(
      (a, b) =>
        ORDER.get(a.state)! - ORDER.get(b.state)! ||
        names.compare(a.path, b.path),
    )
    .map(({ state, path, movedTo, left: a, right: b }) => {
      const one = a === undefined ? undefined : left[a].file;
      const two = b === undefined ? undefined : right[b].file;
      const newer =
        state === "different" && one && two
          ? one.lastModified > two.lastModified
            ? "The first is newer"
            : one.lastModified < two.lastModified
              ? "The second is newer"
              : ""
          : "";
      return [
        LABELS.get(state)!,
        path,
        one ? String(one.size) : "",
        two ? String(two.size) : "",
        one ? dateText(one.lastModified) : "",
        two ? dateText(two.lastModified) : "",
        movedTo === undefined ? newer : `Now at ${movedTo}`,
      ];
    });

/** Lists the files of the first folder that the second lacks or has in another version. */
export const filesToCopy = (
  rows: readonly Row[],
  left: readonly PlacedFile[],
): PlacedFile[] =>
  rows.flatMap(({ state, path, left: index }) =>
    (state === "missing" || state === "different") && index !== undefined
      ? [{ path, file: left[index].file }]
      : [],
  );

/** Says whether the second folder has everything of the first, and what it lacks. */
export const judge = (
  { missing, different, extra, moved }: Record<State, number>,
  unread: number,
): { complete: boolean; text: string } => {
  const gaps = [
    missing > 0 && `${amountOf(missing, "file")} missing`,
    different > 0 && `${amountOf(different, "file")} different`,
    unread > 0 && `${amountOf(unread, "file")} not readable`,
  ].filter(Boolean);
  if (gaps.length)
    return {
      complete: false,
      text: `The second folder isn't complete: ${gaps.join(", ")}.`,
    };
  return {
    complete: true,
    text:
      extra || moved
        ? "Everything from the first folder is in the second. The second also has files in other places."
        : "Both folders have the same files.",
  };
};
