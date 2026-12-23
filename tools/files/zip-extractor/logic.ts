import { isProgram } from "../_kit/safe-path";
import type { Entry } from "../_kit/types";

/** Unpacked size from which on a very high ratio is suspicious. */
const LARGE = 1024 ** 3;
/** Ordinary files hardly ever shrink to a two-hundredth. */
const HIGHEST_RATIO = 200;

export type Findings = {
  files: number;
  size: number;
  locked: boolean;
  /** Paths of programs, which can do harm when they come from a stranger. */
  programs: string[];
  /** Whether it unpacks to so much more than it holds that it may be a trap. */
  bomb: boolean;
  /** Names that had to be changed to be safe. */
  renamed: number;
};

/** Sums up what matters before an archive is unpacked. */
export const inspectEntries = (entries: readonly Entry[]): Findings => {
  const files = entries.filter(({ folder }) => !folder);
  const size = files.reduce((sum, entry) => sum + entry.size, 0);
  const packed = files.reduce((sum, entry) => sum + entry.packed, 0);
  return {
    files: files.length,
    size,
    locked: files.some(({ locked }) => locked),
    programs: files.flatMap(({ path }) => (isProgram(path) ? [path] : [])),
    bomb: size > LARGE && size > packed * HIGHEST_RATIO,
    renamed: files.filter(({ renamed }) => renamed).length,
  };
};
