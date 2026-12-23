import { explainProblem } from "../_kit/problems";
import { baseName } from "../_kit/safe-path";
import { calmReport, equalFiles } from "../_kit/same-bytes";
import type { Failure, PlacedFile, Report } from "../_kit/types";
import { findDuplicates } from "../duplicate-file-finder/find";
import { topFolder } from "../folder-to-file-list/logic";
import type { Row } from "./logic";

export type CompareInput = {
  left: readonly PlacedFile[];
  right: readonly PlacedFile[];
  /** Reads every byte instead of trusting name and size. */
  content: boolean;
};

export type Comparison = { rows: Row[]; failed: Failure[] };

/** Leaves out the folder around everything, since the two folders may have different names. */
const innerPaths = (files: readonly PlacedFile[]): string[] => {
  const top = topFolder(files);
  return files.map(({ path }) => (top ? path.slice(top.length + 1) : path));
};

/** Compares two folders file by file, and finds files that were only moved or renamed. */
export const compareFolders = async (
  { left, right, content }: CompareInput,
  report?: Report,
): Promise<Comparison> => {
  const [leftPaths, rightPaths] = [innerPaths(left), innerPaths(right)];
  // macOS may write é as two signs, which looks the same but is another text.
  const places = new Map(
    rightPaths.map((path, index) => [path.normalize("NFC"), index]),
  );
  const rows: Row[] = [];
  const failed: Failure[] = [];
  const pairs: [left: number, right: number][] = [];
  let onlyLeft: number[] = [];
  leftPaths.forEach((path, index) => {
    const other = places.get(path.normalize("NFC"));
    if (other === undefined) onlyLeft.push(index);
    else pairs.push([index, other]);
  });
  const matched = new Set(pairs.map(([, index]) => index));
  let onlyRight = right.map((_, index) => index).filter((i) => !matched.has(i));

  const toRead = content
    ? pairs.filter(([a, b]) => left[a].file.size === right[b].file.size)
    : [];
  const pairBytes = toRead.reduce((sum, [a]) => sum + left[a].file.size, 0);
  // Moved files are looked for afterwards, among those with an equal size on the other side.
  const sizes = new Set(onlyRight.map((index) => right[index].file.size));
  const lost = onlyLeft.filter(
    (index) => left[index].file.size && sizes.has(left[index].file.size),
  );
  const lostSizes = new Set(lost.map((index) => left[index].file.size));
  const extra = onlyRight.filter((index) =>
    lostSizes.has(right[index].file.size),
  );
  const movedBytes = content
    ? [
        ...lost.map((index) => left[index].file.size),
        ...extra.map((index) => right[index].file.size),
      ].reduce((sum, size) => sum + size, 0)
    : 0;
  const total = pairBytes + movedBytes;
  const tell = calmReport(report);

  let done = 0;
  for (const [a, b] of pairs) {
    const [one, two] = [left[a].file, right[b].file];
    let same = one.size === two.size;
    if (same && content)
      try {
        same = await equalFiles(one, two, (bytes) => tell(done + bytes, total));
        done += one.size;
      } catch (problem) {
        failed.push({ name: leftPaths[a], reason: explainProblem(problem) });
        done += one.size;
        continue;
      }
    rows.push({
      state: same ? "same" : "different",
      path: leftPaths[a],
      left: a,
      right: b,
    });
  }

  const moved: [number, number][] = [];
  if (content && lost.length) {
    const found = await findDuplicates(
      {
        files: [
          ...lost.map((index) => left[index].file),
          ...extra.map((index) => right[index].file),
        ],
      },
      (bytes) => tell(pairBytes + bytes, total),
    );
    for (const group of found.groups) {
      const from = group.filter((index) => index < lost.length);
      const to = group.filter((index) => index >= lost.length);
      for (const [place, index] of from.entries())
        if (place < to.length)
          moved.push([lost[index], extra[to[place] - lost.length]]);
    }
  } else if (!content) {
    /** Tells files apart by what is known without reading them. */
    const mark = ({ path, file }: PlacedFile) =>
      `${file.size} ${baseName(path).normalize("NFC")}`;
    const others = new Map(extra.map((index) => [mark(right[index]), index]));
    for (const index of lost) {
      const other = others.get(mark(left[index]));
      if (other === undefined) continue;
      others.delete(mark(left[index]));
      moved.push([index, other]);
    }
  }
  const movedLeft = new Set(moved.map(([index]) => index));
  const movedRight = new Set(moved.map(([, index]) => index));
  onlyLeft = onlyLeft.filter((index) => !movedLeft.has(index));
  onlyRight = onlyRight.filter((index) => !movedRight.has(index));
  for (const [a, b] of moved)
    rows.push({
      state: "moved",
      path: leftPaths[a],
      movedTo: rightPaths[b],
      left: a,
      right: b,
    });
  for (const index of onlyLeft)
    rows.push({ state: "missing", path: leftPaths[index], left: index });
  for (const index of onlyRight)
    rows.push({ state: "extra", path: rightPaths[index], right: index });
  return { rows, failed };
};
