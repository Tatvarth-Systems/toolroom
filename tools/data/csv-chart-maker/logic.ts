import { numberLocale } from "@/lib/money";

import { suggestFields } from "../_table/suggest";
import { compareCells, parseLooseNumber, type Table } from "../_table/table";

export type ChartKind = "column" | "bar" | "line" | "pie" | "scatter";

export type ChartAggregate = "sum" | "average" | "count" | "none";

export type ChartSort = "data" | "label" | "value-desc" | "value-asc";

export type ChartOptions = {
  kind: ChartKind;
  x: number;
  /** Number columns to plot; ignored when counting rows. */
  ys: number[];
  aggregate: ChartAggregate;
  sort: ChartSort;
  /** Keep this many categories and fold the rest into "Other"; null keeps all. */
  top: number | null;
};

export type Series = { name: string; values: (number | null)[] };

export type CategoryData = {
  kind: "category";
  xName: string;
  categories: string[];
  series: Series[];
  skipped: number;
  folded: number;
};

export type ScatterData = {
  kind: "scatter";
  xName: string;
  series: { name: string; points: { x: number; y: number; row: number }[] }[];
  skipped: number;
  /** Points left out because a series already has the most it can show. */
  cut: number;
};

export type ChartData = CategoryData | ScatterData;

/** Categorical slots, in order, validated for colour-blind separation: one set per theme. */
export const PALETTE = {
  light: [
    "#257de0",
    "#f47230",
    "#00b894",
    "#f2a600",
    "#ee7fac",
    "#008a17",
    "#6a4ce2",
    "#ec4647",
  ],
  dark: [
    "#338ced",
    "#e76624",
    "#00a888",
    "#d28e05",
    "#e24d8b",
    "#0aac23",
    "#9887ef",
    "#eb6263",
  ],
} as const;

export const MAX_SERIES = PALETTE.light.length;
export const MAX_SCATTER_SERIES = 3;
export const MAX_CATEGORIES = 200;
export const MAX_POINTS = 5000;
export const OTHER = "Other";

/** Names a column, falling back to its position. */
const columnName = (headers: readonly string[], index: number) =>
  headers[index] || `Column ${index + 1}`;

/** Turns the table into plot-ready series for the chosen chart. */
export const buildChartData = (
  table: Table,
  options: ChartOptions,
): ChartData => {
  let skipped = 0;
  let cut = 0;
  if (options.kind === "scatter") {
    const ys = options.ys.slice(0, MAX_SCATTER_SERIES);
    const series = ys.map((column) => ({
      name: columnName(table.headers, column),
      points: [] as { x: number; y: number; row: number }[],
    }));
    table.rows.forEach((row, index) => {
      const x = parseLooseNumber(row[options.x] ?? "");
      ys.forEach((column, position) => {
        const y = parseLooseNumber(row[column] ?? "");
        if (x === null || y === null) {
          if ((row[options.x] ?? "").trim() || (row[column] ?? "").trim())
            skipped += 1;
          return;
        }
        if (series[position].points.length < MAX_POINTS)
          series[position].points.push({ x, y, row: index + 1 });
        else cut += 1;
      });
    });
    return {
      kind: "scatter",
      xName: columnName(table.headers, options.x),
      series,
      skipped,
      cut,
    };
  }

  const counting = options.aggregate === "count" || !options.ys.length;
  const ys = counting
    ? []
    : options.ys.slice(0, options.kind === "pie" ? 1 : MAX_SERIES);
  const names = counting
    ? ["Rows"]
    : ys.map((column) => columnName(table.headers, column));

  let categories: string[] = [];
  let values: (number | null)[][] = names.map(() => []);
  if (options.aggregate === "none" && !counting) {
    // Plot each row as it is, so repeated labels stay separate points.
    for (const row of table.rows) {
      categories.push((row[options.x] ?? "").trim() || "(blank)");
      ys.forEach((column, position) => {
        const cell = (row[column] ?? "").trim();
        const number = parseLooseNumber(cell);
        if (cell && number === null) skipped += 1;
        values[position].push(number);
      });
    }
  } else {
    const groups = new Map<string, { sum: number[]; count: number[] }>();
    for (const row of table.rows) {
      const label = (row[options.x] ?? "").trim() || "(blank)";
      let group = groups.get(label);
      if (!group) {
        group = { sum: names.map(() => 0), count: names.map(() => 0) };
        groups.set(label, group);
      }
      if (counting) {
        group.count[0] += 1;
        continue;
      }
      ys.forEach((column, position) => {
        const cell = (row[column] ?? "").trim();
        if (!cell) return;
        const number = parseLooseNumber(cell);
        if (number === null) {
          skipped += 1;
          return;
        }
        group.sum[position] += number;
        group.count[position] += 1;
      });
    }
    categories = [...groups.keys()];
    values = names.map((_, position) =>
      categories.map((label) => {
        const group = groups.get(label)!;
        if (counting) return group.count[0];
        if (!group.count[position]) return null;
        return options.aggregate === "average"
          ? group.sum[position] / group.count[position]
          : group.sum[position];
      }),
    );
  }

  // Sort categories, keeping each series' values aligned with its label.
  let order = categories.map((_, index) => index);
  if (options.sort === "label")
    order.sort((a, b) => compareCells(categories[a], categories[b]));
  else if (options.sort !== "data") {
    const total = (index: number) =>
      values.reduce((sum, series) => sum + (series[index] ?? 0), 0);
    const direction = options.sort === "value-desc" ? -1 : 1;
    order.sort((a, b) => direction * (total(a) - total(b)));
  }

  // Fold the tail into "Other": added up for sums and counts, dropped for averages and raw rows.
  let folded = 0;
  const limit = Math.min(options.top ?? MAX_CATEGORIES, MAX_CATEGORIES);
  if (order.length > limit) {
    const kept = order.slice(0, limit - 1);
    const rest = order.slice(limit - 1);
    folded = rest.length;
    const canAdd = counting || options.aggregate === "sum";
    order = canAdd ? kept : order.slice(0, limit);
    if (canAdd) {
      categories = [...kept.map((index) => categories[index]), OTHER];
      values = values.map((series) => [
        ...kept.map((index) => series[index]),
        rest.reduce<number | null>(
          (sum, index) =>
            series[index] === null ? sum : (sum ?? 0) + (series[index] ?? 0),
          null,
        ),
      ]);
      return {
        kind: "category",
        xName: columnName(table.headers, options.x),
        categories,
        series: names.map((name, position) => ({
          name,
          values: values[position],
        })),
        skipped,
        folded,
      };
    }
    folded = categories.length - limit;
  }
  return {
    kind: "category",
    xName: columnName(table.headers, options.x),
    categories: order.map((index) => categories[index]),
    series: names.map((name, position) => ({
      name,
      values: order.map((index) => values[position][index]),
    })),
    skipped,
    folded,
  };
};

/** Picks round axis ticks that cover a range, such as 0, 500, 1000, 1500. */
export const niceTicks = (min: number, max: number, target = 5): number[] => {
  let low = Math.min(min, 0);
  let high = Math.max(max, 0);
  if (low === high) high = low + 1;
  const rough = (high - low) / target;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10]
      .map((factor) => factor * magnitude)
      .find((candidate) => candidate >= rough) ?? 10 * magnitude;
  low = Math.floor(low / step) * step;
  high = Math.ceil(high / step) * step;
  const ticks: number[] = [];
  for (let value = low; value <= high + step / 2; value += step)
    ticks.push(Math.round(value / step) * step);
  return ticks.map((tick) => Number(tick.toPrecision(12)));
};

/** Picks ticks for a scatter axis, which doesn't have to start at zero, with room around the outermost points. */
export const rangeTicks = (min: number, max: number, target = 5): number[] => {
  if (min === max)
    return niceTicks(min - 1, max + 1, target).filter(
      (tick) => tick >= min - 1 && tick <= max + 1,
    );
  const span = max - min;
  const magnitude = 10 ** Math.floor(Math.log10(span / target));
  const step =
    [1, 2, 2.5, 5, 10]
      .map((factor) => factor * magnitude)
      .find((candidate) => candidate >= span / target) ?? 10 * magnitude;
  const ticks: number[] = [];
  for (
    let value = Math.floor(min / step) * step;
    value <= Math.ceil(max / step) * step + step / 2;
    value += step
  ) {
    ticks.push(Number((Math.round(value / step) * step).toPrecision(12)));
  }
  // Keep points off the plot's edges by adding a step where the data sits exactly on the end tick.
  if (ticks[0] === min)
    ticks.unshift(Number((ticks[0] - step).toPrecision(12)));
  if (ticks[ticks.length - 1] === max)
    ticks.push(Number((ticks[ticks.length - 1] + step).toPrecision(12)));
  return ticks;
};

/** Formats an axis tick exactly: in full below 10,000, compact above it (12K, 1.25M). */
export const formatTick = (value: number, compact: boolean): string => {
  if (!compact)
    return value.toLocaleString(numberLocale(), {
      maximumSignificantDigits: 8,
    });
  const abs = Math.abs(value);
  const [divisor, suffix] =
    abs >= 1e9
      ? [1e9, "B"]
      : abs >= 1e6
        ? [1e6, "M"]
        : abs >= 1e3
          ? [1e3, "K"]
          : [1, ""];
  return `${Number((value / divisor).toPrecision(8))}${suffix}`;
};

/** Formats a value drawn on the chart itself: large ones short, to three digits. */
export const formatLabel = (value: number): string =>
  Math.abs(value) >= 100_000
    ? formatTick(Number(value.toPrecision(3)), true)
    : formatValue(value);

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Shortens axis labels: ISO dates in one year become "3 Nov", across years "Nov 2026"; other labels stay as they are. */
export const axisLabels = (categories: readonly string[]): string[] => {
  const dates = categories.map((label) =>
    /^(\d{4})-(\d{2})-(\d{2})/.exec(label),
  );
  if (
    !dates.length ||
    dates.some(
      (match) => !match || Number(match[2]) < 1 || Number(match[2]) > 12,
    )
  )
    return [...categories];
  const years = new Set(dates.map((match) => match![1]));
  return dates.map((match) => {
    const [, year, month, day] = match!;
    return years.size === 1
      ? `${Number(day)} ${MONTHS[Number(month) - 1]}`
      : `${MONTHS[Number(month) - 1]} ${year}`;
  });
};

/** Formats a value for tooltips and the table view. */
export const formatValue = (value: number | null): string =>
  value === null
    ? "–"
    : value.toLocaleString(
        numberLocale(),
        // Two decimals would turn 0.004 into 0.
        Math.abs(value) < 1
          ? { maximumSignificantDigits: 3 }
          : { maximumFractionDigits: 2 },
      );

/** Suggests a chart: a text column with a handful of values for labels, and an amount-like number column to plot. */
export const suggestChart = (table: Table): { x: number; ys: number[] } => {
  const { label, value } = suggestFields(table);
  return { x: label ?? 0, ys: value === null ? [] : [value] };
};

/** Writes chart data as table rows for the table view and CSV download. */
export const chartRows = (data: ChartData): string[][] => {
  if (data.kind === "scatter") {
    return [
      ["Series", data.xName, "Value", "Row"],
      ...data.series.flatMap((series) =>
        series.points.map((point) => [
          series.name,
          String(point.x),
          String(point.y),
          String(point.row),
        ]),
      ),
    ];
  }
  return [
    ["", ...data.series.map((series) => series.name)],
    ...data.categories.map((category, index) => [
      category,
      ...data.series.map((series) =>
        series.values[index] === null ? "" : String(series.values[index]),
      ),
    ]),
  ];
};
