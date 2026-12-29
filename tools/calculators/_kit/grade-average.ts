/** A course with its grade point, or a term with its average. */
export type Graded = { credits: number; points: number };

/** Averages grade points by credits: a term's average from courses, or a whole degree's from terms. */
export const gradeAverage = (
  items: readonly Graded[],
): { credits: number; earned: number; average: number } | undefined => {
  const credits = items.reduce((sum, item) => sum + item.credits, 0);
  if (credits <= 0) return undefined;
  const earned = items.reduce(
    (sum, item) => sum + item.credits * item.points,
    0,
  );
  return { credits, earned, average: earned / credits };
};

/** Finds the average needed over the credits still to come to finish on a target. */
export const neededAverage = (
  done: { credits: number; earned: number },
  creditsLeft: number,
  target: number,
): number =>
  (target * (done.credits + creditsLeft) - done.earned) / creditsLeft;
