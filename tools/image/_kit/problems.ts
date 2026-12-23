/** A sentence meant for the visitor, as opposed to an error of the program. */
export class Problem extends Error {}

/** Turns whatever went wrong into a sentence for the visitor. */
export const explainProblem = (problem: unknown): string => {
  if (problem instanceof Problem) return problem.message;
  const text = problem instanceof Error ? problem.message : String(problem);
  if (problem instanceof RangeError || /allocat|out of memory|OOM/i.test(text))
    return "This device ran out of memory. Close other tabs, or work with a smaller picture.";
  return "This picture couldn't be processed. It may be damaged. Opening it in another program and saving it again often helps.";
};
