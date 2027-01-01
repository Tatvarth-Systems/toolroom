import { parseDay, type DayNumber } from "@/lib/dates";
import { parseCsv } from "@/tools/data/_table/csv";
import { parseDateLoose } from "@/tools/data/_table/dates";
import { parseLooseNumber } from "@/tools/data/_table/table";

/** Money moving on a day: plus when it goes into the investment, minus when it comes back. */
export type Flow = { day: DayNumber; amount: number };

export type ReadFlows = {
  flows: Flow[];
  problems: { line: number; text: string }[];
};

/** Reads one line such as "05/04/2024, 10,000", also with tabs or spaces between. */
const readLine = (line: string): Flow | undefined => {
  const cells = (
    line.includes("\t") ? parseCsv(line, { delimiter: "\t" }).rows[0] : [line]
  ).filter((cell) => cell.trim());
  /** Builds a flow when both parts can be read. */
  const pair = (date: string, amount: string): Flow | undefined => {
    const day = parseDay(parseDateLoose(date)?.slice(0, 10) ?? "");
    const value = parseLooseNumber(amount.replace("−", "-"));
    return day !== undefined && value !== null
      ? { day, amount: value }
      : undefined;
  };
  if (cells.length >= 2) return pair(cells[0], cells[1]);
  // One piece of text: the amount is whatever follows the longest start that is a date.
  const text = (cells[0] ?? "").trim().replaceAll('"', "");
  for (let end = text.length - 1; end > 5; end -= 1) {
    if (!/[\s,;]/.test(text[end])) continue;
    const found = pair(
      text.slice(0, end).replace(/[\s,;]+$/, ""),
      text.slice(end + 1).trim(),
    );
    if (found) return found;
  }
  return undefined;
};

/** Reads a pasted list with a date and an amount on each line; a heading at the top is passed over. */
export const readFlows = (text: string, minusIsPaidIn = false): ReadFlows => {
  const result: ReadFlows = { flows: [], problems: [] };
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const flow = readLine(line);
    if (flow)
      result.flows.push({
        day: flow.day,
        amount: minusIsPaidIn ? -flow.amount : flow.amount,
      });
    else if (index > 0 || /\d/.test(line))
      result.problems.push({ line: index + 1, text: line.trim() });
  });
  return result;
};

/** Value of all flows on the first day at a yearly rate, counting years of 365 days as spreadsheets do. */
const presentValue = (flows: readonly Flow[], rate: number): number => {
  const start = flows[0].day;
  return flows.reduce(
    (sum, { day, amount }) =>
      sum + amount / (1 + rate) ** ((day - start) / 365),
    0,
  );
};

export type Xirr =
  | {
      rate: number;
      /** Another rate fits as well, which can happen when money went in and out by turns. */
      hasOther: boolean;
    }
  | { error: string };

/** Yearly rates between which an answer is looked for, from almost everything lost to a millionfold gain. */
const RATES = [
  -0.999, -0.95, -0.85, -0.7, -0.5, -0.35, -0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2,
  0.35, 0.5, 0.75, 1, 2, 4, 8, 16, 64, 256, 1024, 1e4, 1e6,
];

/** The same span in steps of half a percent, so that two answers close together aren't stepped over. */
const FINE_RATES = [
  ...Array.from({ length: 4155 }, (_, step) => 0.001 * 1.005 ** step - 1),
  ...RATES,
].toSorted((a, b) => a - b);

/** Counts how often money changes direction; with one change there can be only one answer. */
const turnsIn = (flows: readonly Flow[]): number =>
  flows.filter(
    ({ amount }, index) =>
      index > 0 && Math.sign(amount) !== Math.sign(flows[index - 1].amount),
  ).length;

/** Narrows down the rate between two rates where the value changes its sign. */
const narrow = (flows: readonly Flow[], from: number, to: number): number => {
  let [low, high] = [from, to];
  const sign = Math.sign(presentValue(flows, low));
  for (let turn = 0; turn < 200; turn += 1) {
    const middle = (low + high) / 2;
    if (Math.sign(presentValue(flows, middle)) === sign) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
};

/** Finds the yearly return that makes money in and money out worth the same. */
export const findXirr = (unsorted: readonly Flow[]): Xirr => {
  const flows = unsorted
    .filter(({ amount }) => amount !== 0)
    .toSorted((a, b) => a.day - b.day);
  if (
    !flows.some(({ amount }) => amount > 0) ||
    !flows.some(({ amount }) => amount < 0)
  )
    return {
      error:
        "There has to be money paid in and money that came back or a value today.",
    };
  if (flows[0].day === flows[flows.length - 1].day)
    return {
      error: "All dates are the same day, so there is no time to grow.",
    };

  const rates = turnsIn(flows) > 1 ? FINE_RATES : RATES;
  const values = rates.map((rate) => presentValue(flows, rate));
  const answers = rates
    .flatMap((rate, index) => {
      if (values[index] === 0) return [rate];
      const next = values[index + 1];
      return next && Math.sign(next) !== Math.sign(values[index])
        ? [narrow(flows, rate, rates[index + 1])]
        : [];
    })
    .toSorted((a, b) => Math.abs(a) - Math.abs(b));
  return answers.length
    ? { rate: answers[0], hasOther: answers.length > 1 }
    : {
        error:
          "No yearly return fits these figures. Check the signs and dates.",
      };
};
