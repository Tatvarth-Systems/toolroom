import { parseNumberList } from "../_kit/number-list";

export type Summary = {
  count: number;
  sum: number;
  mean: number;
  median: number;
  /** Values that appear most often; empty when none repeats. */
  modes: number[];
  modeCount: number;
  min: number;
  max: number;
  lowerQuartile: number;
  upperQuartile: number;
  /** Standard deviation treating the list as everything there is. */
  populationDeviation: number;
  /** Standard deviation treating the list as a sample; undefined for a single value. */
  sampleDeviation?: number;
  /** Present when every value is above zero. */
  geometricMean?: number;
};

/** Reads a point part-way along a sorted list, the way Excel's QUARTILE.INC does. */
const quantile = (sorted: readonly number[], share: number): number => {
  const position = (sorted.length - 1) * share;
  const low = Math.floor(position);
  const high = Math.min(low + 1, sorted.length - 1);
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
};

/** Describes a list of numbers; undefined when it is empty. */
export const summarise = (values: readonly number[]): Summary | undefined => {
  if (!values.length) return undefined;
  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((total, value) => total + value, 0);
  const mean = sum / count;
  const squares = sorted.reduce(
    (total, value) => total + (value - mean) ** 2,
    0,
  );

  const counts = new Map<number, number>();
  for (const value of sorted) counts.set(value, (counts.get(value) ?? 0) + 1);
  const modeCount = Math.max(...counts.values());
  const modes =
    modeCount > 1
      ? [...counts]
          .filter(([, times]) => times === modeCount)
          .map(([value]) => value)
      : [];

  return {
    count,
    sum,
    mean,
    median: quantile(sorted, 0.5),
    modes,
    modeCount,
    min: sorted[0],
    max: sorted[count - 1],
    lowerQuartile: quantile(sorted, 0.25),
    upperQuartile: quantile(sorted, 0.75),
    populationDeviation: Math.sqrt(squares / count),
    sampleDeviation: count > 1 ? Math.sqrt(squares / (count - 1)) : undefined,
    geometricMean:
      sorted[0] > 0
        ? Math.exp(
            sorted.reduce((total, value) => total + Math.log(value), 0) / count,
          )
        : undefined,
  };
};

export type WeightedRow = { value: number; weight: number };

export type WeightedResult = {
  rows: WeightedRow[];
  /** Line numbers that don't hold a value and a weight. */
  badLines: number[];
  totalWeight: number;
  totalProduct: number;
  mean?: number;
};

/** Reads a value and its weight from each line, ignoring words such as a subject's name. */
export const weightedAverage = (text: string): WeightedResult => {
  const rows: WeightedRow[] = [];
  const badLines: number[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const { values } = parseNumberList(line);
    if (values.length === 2 && values[1] >= 0)
      rows.push({ value: values[0], weight: values[1] });
    else badLines.push(index + 1);
  });
  const totalWeight = rows.reduce((total, row) => total + row.weight, 0);
  const totalProduct = rows.reduce(
    (total, row) => total + row.value * row.weight,
    0,
  );
  return {
    rows,
    badLines,
    totalWeight,
    totalProduct,
    mean: totalWeight > 0 ? totalProduct / totalWeight : undefined,
  };
};
