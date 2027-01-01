/** A conversion of the form percentage = (CGPA − less) × times + plus. */
export type Rule = { less: number; times: number; plus: number };

// Checked on the institutions' own sites on 22 December 2026: CBSE circular 24/2010; Anna University
// ACOE conversion note; VTU "CGPA standard formula" page and its 2022 and 2025 B.E./B.Tech regulations;
// JNTU Hyderabad R25 B.Tech regulations.
export const RULES = [
  {
    id: "9.5",
    label: "CGPA × 9.5",
    usedBy: "CBSE Class 10 results under the old grading system",
    less: 0,
    times: 9.5,
    plus: 0,
  },
  {
    id: "10",
    label: "CGPA × 10",
    usedBy: "Anna University, and VTU's 2022 and 2025 schemes",
    less: 0,
    times: 10,
    plus: 0,
  },
  {
    id: "0.75",
    label: "(CGPA − 0.75) × 10",
    usedBy: "VTU's 2015, 2017 and 2018 schemes",
    less: 0.75,
    times: 10,
    plus: 0,
  },
  {
    id: "0.5",
    label: "(CGPA − 0.5) × 10",
    usedBy: "JNTU Hyderabad",
    less: 0.5,
    times: 10,
    plus: 0,
  },
] as const satisfies readonly (Rule & {
  id: string;
  label: string;
  usedBy: string;
})[];

/** Turns a CGPA into a percentage; low grades under a rule that subtracts stop at zero. */
export const toPercent = (cgpa: number, { less, times, plus }: Rule): number =>
  Math.max(0, (cgpa - less) * times + plus);

/** Turns a percentage back into the CGPA that gives it. */
export const toCgpa = (percent: number, { less, times, plus }: Rule): number =>
  (percent - plus) / times + less;
