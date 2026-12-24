import { Problem } from "@/tools/files/_kit/problems";

import { NOT_MEDIA } from "./problem-texts";

export { Problem };

export * from "./problem-texts";

/** What the engine and browsers say, and what it means for the visitor. */
const MEANINGS: readonly (readonly [RegExp, string])[] = [
  [/unsupported or unrecognizable format|UnsupportedInputFormat/i, NOT_MEDIA],
  [
    /quota|no space|disk/i,
    "There isn't enough free space on this device for the result. Free some space and try again.",
  ],
  [
    /allocat|out of memory|array buffer|array length/i,
    "This device ran out of memory. Close other tabs, or use a shorter part or a smaller size.",
  ],
  [
    /could not be read|not be found|notreadable|permission/i,
    "The file couldn't be read. It may have been moved, changed or only be stored in the cloud. Choose it again.",
  ],
  [
    /worker|importing a module script|dynamically imported module|failed to fetch/i,
    "A part of the engine couldn't be loaded. Check your connection and try again.",
  ],
  [
    /encod/i,
    "This browser couldn't write the new file. Choose another format or a smaller size, or try current Chrome or Edge.",
  ],
  [
    /decod/i,
    "A part of this file couldn't be read. It may be damaged, or this browser doesn't know its format.",
  ],
];

/** Turns whatever went wrong into a sentence for the visitor. */
export const explainProblem = (problem: unknown): string => {
  if (problem instanceof Problem) return problem.message;
  if (problem instanceof RangeError)
    return "This device ran out of memory. Close other tabs, or use a shorter part or a smaller size.";
  const text =
    problem instanceof Error
      ? `${problem.name} ${problem.message}`
      : String(problem);
  return (
    MEANINGS.find(([pattern]) => pattern.test(text))?.[1] ??
    "This couldn't be finished. The file may be damaged, or use something unusual."
  );
};
