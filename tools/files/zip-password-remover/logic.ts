import { explainProblem, Problem } from "../_kit/problems";
import type { MadeFile, Report } from "../_kit/types";
import { listZip } from "../_kit/zip-read";
import { rewriteZip } from "../_kit/zip-write";

export type UnlockInput = { files: readonly File[]; password: string };

export type UnlockResult = {
  made: MadeFile[];
  /** ZIPs that couldn't be unlocked, and why. */
  failed: { name: string; reason: string }[];
};

/** Saves ZIPs without their password. One that fails doesn't stop the others. */
export const unlockZips = async (
  { files, password }: UnlockInput,
  report?: Report,
): Promise<UnlockResult> => {
  const total = files.reduce((sum, { size }) => sum + size, 0);
  const result: UnlockResult = { made: [], failed: [] };
  let finished = 0;
  for (const file of files) {
    try {
      const { entries } = await listZip({ file });
      if (!entries.some(({ locked }) => locked))
        throw new Problem("It has no password, so there is nothing to remove.");
      const before = finished;
      result.made.push(
        await rewriteZip(
          {
            source: { file, password },
            name: `${file.name.replace(/\.zip$/i, "")}-unlocked.zip`,
          },
          (done) => report?.(before + done, total),
        ),
      );
    } catch (problem) {
      result.failed.push({ name: file.name, reason: explainProblem(problem) });
    }
    finished += file.size;
  }
  return result;
};
