import { roundTo } from "@/lib/money";

export type MarksInput = {
  /** Marks already earned, and the most that could have been. */
  scored: number;
  scoredOf: number;
  /** The most the final exam can give. */
  finalOf: number;
  /** Overall percentage wanted. */
  target: number;
  /** Lowest percentage allowed in the final itself, for courses with a separate pass mark. */
  finalMinimum: number;
};

export type MarksAnswer = {
  /** Whole marks to aim for. */
  marks: number;
  percentOfFinal: number;
  /** Marks the target alone asks for, before the final's own pass mark. */
  forTarget: number;
  /** Whether the final's own pass mark, not the target, decides. */
  heldByMinimum: boolean;
  possible: boolean;
};

/** Finds the marks needed in a final exam to finish on an overall percentage. */
export const marksNeeded = ({
  scored,
  scoredOf,
  finalOf,
  target,
  finalMinimum,
}: MarksInput): MarksAnswer => {
  const exact = (target * (scoredOf + finalOf)) / 100 - scored;
  const forTarget = Math.max(0, Math.ceil(roundTo(exact, 6)));
  const minimum = Math.ceil(roundTo((finalMinimum * finalOf) / 100, 6));
  const marks = Math.max(forTarget, minimum);
  return {
    marks,
    percentOfFinal: (marks / finalOf) * 100,
    forTarget,
    heldByMinimum: minimum > forTarget,
    possible: marks <= finalOf,
  };
};

/** Finds the percentage needed in a final that counts for part of the grade. */
export const scoreNeeded = (
  current: number,
  finalWeight: number,
  target: number,
): number => (target - current * (1 - finalWeight / 100)) / (finalWeight / 100);
