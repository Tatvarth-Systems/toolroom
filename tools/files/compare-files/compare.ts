import { calmReport, CHUNK, readPart, sameBytes } from "../_kit/same-bytes";
import type { Report } from "../_kit/types";
import type { DifferentRow, FileComparison } from "./logic";

const ROW = 16;
/** Rows of bytes that are shown at most. */
const MOST_ROWS = 100;
/** Larger texts aren't looked at for differences that can't be seen. */
const MOST_TEXT = 20 * 1024 * 1024;

/** Reads a file as text; undefined when it is something else. */
const readText = async (file: Blob): Promise<string | undefined> => {
  if (file.size > MOST_TEXT) return undefined;
  try {
    const text = new TextDecoder("utf-8", {
      fatal: true,
      ignoreBOM: true,
    }).decode(await file.arrayBuffer());
    return text.includes("\0") ? undefined : text;
  } catch {
    return undefined;
  }
};

/** Finds out whether two texts differ only in ways that can't be seen on screen. */
export const hiddenReasons = (a: string, b: string): string[] | undefined => {
  const steps: readonly (readonly [string, (text: string) => string])[] = [
    ["a mark at the start (BOM)", (text) => text.replace(/^\ufeff/, "")],
    ["line endings (Windows or Unix)", (text) => text.replace(/\r\n?/g, "\n")],
    ["spaces at the end of lines", (text) => text.replace(/[ \t]+$/gm, "")],
    ["empty lines at the end", (text) => text.replace(/\n+$/, "")],
  ];
  const reasons: string[] = [];
  let [left, right] = [a, b];
  for (const [reason, clean] of steps) {
    const [nextLeft, nextRight] = [clean(left), clean(right)];
    // Only a step that treats both texts differently explains a part of the difference.
    if (left !== right && (nextLeft === left) !== (nextRight === right))
      reasons.push(reason);
    else if (left !== right && nextLeft === nextRight) reasons.push(reason);
    [left, right] = [nextLeft, nextRight];
  }
  return left === right && reasons.length ? reasons : undefined;
};

/** Compares two files byte by byte. */
export const compareFiles = async (
  { left, right }: { left: File; right: File },
  report?: Report,
): Promise<FileComparison> => {
  const common = Math.min(left.size, right.size);
  const tell = calmReport(report);
  let first: number | undefined;
  let different = 0;
  const rows: DifferentRow[] = [];
  for (let start = 0; start < common; start += CHUNK) {
    const end = Math.min(common, start + CHUNK);
    const [a, b] = await Promise.all([
      readPart(left, start, end),
      readPart(right, start, end),
    ]);
    tell(end, common);
    if (sameBytes(a, b)) continue;
    for (let at = 0; at < a.length; at += 1) {
      if (a[at] === b[at]) continue;
      first ??= start + at;
      different += 1;
      const row = at - (at % ROW);
      if (rows.length < MOST_ROWS && rows.at(-1)?.offset !== start + row)
        rows.push({
          offset: start + row,
          left: [...a.subarray(row, row + ROW)],
          right: [...b.subarray(row, row + ROW)],
        });
    }
  }
  const same = first === undefined && left.size === right.size;
  let hidden: string[] | undefined;
  let text = false;
  if (!same) {
    const [a, b] = await Promise.all([readText(left), readText(right)]);
    text = a !== undefined && b !== undefined;
    if (a !== undefined && b !== undefined) hidden = hiddenReasons(a, b);
  }
  return { same, first, different, common, rows, text, hidden };
};
