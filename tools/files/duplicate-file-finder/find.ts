import { explainProblem } from "../_kit/problems";
import type { Failure, Report } from "../_kit/types";
import type { FoundDuplicates } from "./logic";

/** Bytes compared per step. Most different files already differ at the start, so the first steps are small. */
const STEPS = [16 * 1024, 256 * 1024];
const STEP = 4 * 1024 * 1024;

/** Compares two pieces of the same length, four bytes at a time. */
const sameBytes = (a: Uint8Array, b: Uint8Array): boolean => {
  const words = a.length >> 2;
  const left = new Uint32Array(a.buffer, a.byteOffset, words);
  const right = new Uint32Array(b.buffer, b.byteOffset, words);
  for (let index = 0; index < words; index += 1)
    if (left[index] !== right[index]) return false;
  for (let index = words * 4; index < a.length; index += 1)
    if (a[index] !== b[index]) return false;
  return true;
};

/**
 * Finds files with exactly the same content. Files of the same size are read side by side and sorted
 * into heaps of equal ones, piece by piece; a file that is alone in its heap is dropped right away.
 */
export const findDuplicates = async (
  { files }: { files: readonly File[] },
  report?: Report,
): Promise<FoundDuplicates> => {
  const bySize = new Map<number, number[]>();
  files.forEach(({ size }, index) => {
    const same = bySize.get(size);
    if (same) same.push(index);
    else bySize.set(size, [index]);
  });
  const empty = bySize.get(0)?.length ?? 0;
  bySize.delete(0);
  const candidates = [...bySize].filter(([, same]) => same.length > 1);
  const total = candidates.reduce(
    (sum, [size, same]) => sum + size * same.length,
    0,
  );

  const groups: number[][] = [];
  const failed: Failure[] = [];
  let done = 0;
  let last = 0;
  /** Counts bytes that were read or needn't be read any more. */
  const advance = (bytes: number) => {
    done += bytes;
    if (Date.now() - last < 50) return;
    last = Date.now();
    report?.(done, total);
  };

  /** Splits files of one size into heaps with the same bytes from `start` on. */
  const sort = async (size: number, same: number[]) => {
    const waiting = [{ start: 0, step: 0, members: same }];
    for (let heap = waiting.pop(); heap; heap = waiting.pop()) {
      const { start, step, members } = heap;
      if (start >= size) {
        groups.push(members);
        continue;
      }
      const end = Math.min(size, start + (STEPS[step] ?? STEP));
      const heaps: { bytes: Uint8Array; members: number[] }[] = [];
      for (const index of members) {
        try {
          const bytes = new Uint8Array(
            await files[index].slice(start, end).arrayBuffer(),
          );
          // A file that shrank since it was chosen can't be judged.
          if (bytes.length !== end - start)
            throw new Error("The file could not be read");
          const match = heaps.find((other) => sameBytes(other.bytes, bytes));
          if (match) match.members.push(index);
          else heaps.push({ bytes, members: [index] });
          advance(end - start);
        } catch (problem) {
          failed.push({
            name: files[index].name,
            reason: explainProblem(problem),
          });
          advance(size - start);
        }
      }
      for (const { members: alike } of heaps)
        if (alike.length > 1)
          waiting.push({ start: end, step: step + 1, members: alike });
        else advance(size - end);
    }
  };
  for (const [size, same] of candidates) await sort(size, same);
  return { groups, empty, failed };
};
