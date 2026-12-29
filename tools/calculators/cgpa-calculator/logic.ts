export { gradeAverage, neededAverage } from "../_kit/grade-average";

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
