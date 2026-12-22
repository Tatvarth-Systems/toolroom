/** Letter grades and points from the UGC's ten-point credit system; "Ab" (absent) also counts as 0. */
export const GRADES = [
  { letter: "O", meaning: "Outstanding", points: 10 },
  { letter: "A+", meaning: "Excellent", points: 9 },
  { letter: "A", meaning: "Very good", points: 8 },
  { letter: "B+", meaning: "Good", points: 7 },
  { letter: "B", meaning: "Above average", points: 6 },
  { letter: "C", meaning: "Average", points: 5 },
  { letter: "P", meaning: "Pass", points: 4 },
  { letter: "F", meaning: "Fail or absent", points: 0 },
] as const;

/** A subject with its grade point, or a semester with its SGPA. */
export type Graded = { credits: number; points: number };

/** Averages grade points by credits: an SGPA from subjects, or a CGPA from semesters. */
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

/** Finds the average needed over the credits still to come to finish on a target CGPA. */
export const neededAverage = (
  done: { credits: number; earned: number },
  creditsLeft: number,
  target: number,
): number =>
  (target * (done.credits + creditsLeft) - done.earned) / creditsLeft;
