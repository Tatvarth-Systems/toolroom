import { gradeAverage } from "../_kit/grade-average";

/** The usual US scale with plus and minus grades. A+ is worth 4.0 at most colleges and 4.3 at some. */
export const GRADES = [
  { letter: "A+", points: 4 },
  { letter: "A", points: 4 },
  { letter: "A-", points: 3.7 },
  { letter: "B+", points: 3.3 },
  { letter: "B", points: 3 },
  { letter: "B-", points: 2.7 },
  { letter: "C+", points: 2.3 },
  { letter: "C", points: 2 },
  { letter: "C-", points: 1.7 },
  { letter: "D+", points: 1.3 },
  { letter: "D", points: 1 },
  { letter: "D-", points: 0.7 },
  { letter: "F", points: 0 },
] as const;

/** Marks such as Pass, Withdrawn and Incomplete, which stay out of the average. */
export const NOT_COUNTED = "none";

/** Extra points many high schools give for harder classes. */
export const LEVELS = [
  { id: "regular", name: "Regular", bonus: 0 },
  { id: "honors", name: "Honors", bonus: 0.5 },
  { id: "ap", name: "AP or IB", bonus: 1 },
] as const;

export type LevelId = (typeof LEVELS)[number]["id"];

/** Gives the points for a letter, or undefined for one that isn't on the scale. */
export const gradePoints = (
  letter: string,
  topIs43 = false,
): number | undefined =>
  letter === "A+" && topIs43
    ? 4.3
    : GRADES.find((grade) => grade.letter === letter)?.points;

/** Adds the bonus for a harder class. A failed class earns none. */
export const weightedPoints = (points: number, level: LevelId): number =>
  points === 0
    ? 0
    : points + (LEVELS.find(({ id }) => id === level)?.bonus ?? 0);

/** Joins this term with the credits already on the transcript. */
export const cumulativeGpa = (
  term: { credits: number; average: number },
  before: { credits: number; gpa: number },
) =>
  gradeAverage([
    { credits: term.credits, points: term.average },
    { credits: before.credits, points: before.gpa },
  ]);

/** Writes a GPA the way transcripts do, with two decimals. */
export const formatGpa = (gpa: number): string =>
  (Math.round((gpa + 1e-9) * 100) / 100).toFixed(2);
