import { parseNumberList } from "@/tools/calculators/_kit/number-list";

import { spreadOf } from "../_kit/statistics";

export type RuleId = "1-2s" | "1-3s" | "2-2s" | "R-4s" | "4-1s" | "10x";

/**
 * The Westgard rules as described at westgard.com, read on 2026-12-30. 1-2s only warns. R-4s is
 * meant for results of one run, so it needs two or more of them.
 */
export const RULES: readonly {
  id: RuleId;
  name: string;
  meaning: string;
  isWarning?: boolean;
}[] = [
  {
    id: "1-3s",
    name: "1-3s",
    meaning: "One result lies more than 3 SD from the mean",
  },
  {
    id: "2-2s",
    name: "2-2s",
    meaning: "Two in a row lie more than 2 SD out on the same side",
  },
  {
    id: "R-4s",
    name: "R-4s",
    meaning: "In one run, one result is above +2 SD and another below −2 SD",
  },
  {
    id: "4-1s",
    name: "4-1s",
    meaning: "Four in a row lie more than 1 SD out on the same side",
  },
  {
    id: "10x",
    name: "10x",
    meaning: "Ten in a row lie on the same side of the mean",
  },
  {
    id: "1-2s",
    name: "1-2s",
    meaning: "One result lies more than 2 SD from the mean",
    isWarning: true,
  },
];

export const MOST_RESULTS = 200;

export type Result = { label: string; value: number };

/** Reads one result in each line, with an optional date or batch in front of it. */
export const readResults = (
  text: string,
): { results: Result[]; wrong: number[] } => {
  const results: Result[] = [];
  const wrong: number[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const [, label, figure] = /^(?:(.*?)[\s,;]+)?(\S+)$/.exec(trimmed) ?? [];
    const { values, skipped } = parseNumberList(figure ?? "");
    if (values.length === 1 && !skipped.length)
      results.push({
        label: label?.trim() || String(results.length + 1),
        value: values[0],
      });
    // A first line with words is a heading, copied along with the table.
    else if (index > 0) wrong.push(index + 1);
  });
  return { results, wrong };
};

/** Mean and standard deviation of the first results, which set the limits of the chart. */
export const limitsFrom = (results: readonly Result[], count: number) =>
  spreadOf(results.slice(0, count).map(({ value }) => value));

/** Returns how many standard deviations a result lies from the mean, without the dust that 5.4 − 5.1 leaves. */
export const scoreOf = (
  value: number,
  mean: number,
  deviation: number,
): number => Number(((value - mean) / deviation).toFixed(9));

/** Tells whether the last `count` scores up to an index all pass a test. */
const lastAll = (
  scores: readonly number[],
  index: number,
  count: number,
  test: (score: number) => boolean,
): boolean =>
  index >= count - 1 && scores.slice(index - count + 1, index + 1).every(test);

/** Lists the rules that each result breaks, given the scores in standard deviations. */
export const checkRules = (
  scores: readonly number[],
  rules: readonly RuleId[],
  perRun = 1,
): RuleId[][] =>
  scores.map((score, index) => {
    /** Tells whether a row of results lies beyond a limit on one side. */
    const row = (count: number, limit: number): boolean =>
      lastAll(scores, index, count, (one) => one > limit) ||
      lastAll(scores, index, count, (one) => one < -limit);
    const run = scores.slice(index - (index % perRun), index + 1);
    const broken: Record<RuleId, boolean> = {
      "1-3s": Math.abs(score) > 3,
      "2-2s": row(2, 2),
      "R-4s":
        Math.abs(score) > 2 &&
        run.some((one) => one > 2) &&
        run.some((one) => one < -2),
      "4-1s": row(4, 1),
      "10x": row(10, 0),
      "1-2s": Math.abs(score) > 2,
    };
    return RULES.filter(({ id }) => rules.includes(id) && broken[id]).map(
      ({ id }) => id,
    );
  });
