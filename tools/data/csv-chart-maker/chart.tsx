"use client";

import {
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from "react";

import {
  axisLabels,
  formatTick,
  formatValue,
  niceTicks,
  PALETTE,
  rangeTicks,
  type CategoryData,
  type ChartData,
  type ChartKind,
  type ScatterData,
} from "./logic";

/** Chart chrome for one theme; every colour is explicit so a downloaded SVG or PNG looks the same. */
export type ChartTheme = {
  surface: string;
  ink: string;
  secondary: string;
  grid: string;
  axis: string;
  hover: string;
  series: readonly string[];
};

export const THEMES: Record<"light" | "dark", ChartTheme> = {
  light: {
    surface: "#ffffff",
    ink: "#1c1917",
    secondary: "#57534e",
    grid: "#e7e5e4",
    axis: "#c2c0be",
    hover: "#f5f5f4",
    series: PALETTE.light,
  },
  dark: {
    surface: "#151311",
    ink: "#fafaf9",
    secondary: "#a8a29e",
    grid: "#292524",
    axis: "#4a4542",
    hover: "#1f1c1a",
    series: PALETTE.dark,
  },
};

export const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const TICK = 12;
const CHAR = 6.8;
const BAR = 24;
const GAP = 2;

type ChartProps = {
  data: ChartData;
  kind: ChartKind;
  width: number;
  theme: ChartTheme;
  title: string;
  xLabel: string;
  yLabel: string;
  svgRef?: Ref<SVGSVGElement>;
};

type Tip = {
  x: number;
  y: number;
  heading: string;
  rows: { color: string; name: string; value: string; line: boolean }[];
};

/** Rough width of a label in pixels at the tick size. */
const textWidth = (text: string, size = TICK) =>
  text.length * CHAR * (size / TICK);

/** Shortens a label to fit a width, ending it with an ellipsis. */
const fit = (text: string, width: number) => {
  const chars = Math.max(1, Math.floor(width / CHAR));
  return text.length <= chars
    ? text
    : `${text.slice(0, Math.max(1, chars - 1))}…`;
};

/** A bar with a 4px rounded data end and a square end on the baseline, in either direction. */
const barPath = (
  x: number,
  y: number,
  w: number,
  h: number,
  end: "top" | "bottom" | "right" | "left",
) => {
  const r = Math.max(0, Math.min(4, w / 2, h / 2));
  if (end === "top")
    return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
  if (end === "bottom")
    return `M${x},${y} V${y + h - r} Q${x},${y + h} ${x + r},${y + h} H${x + w - r} Q${x + w},${y + h} ${x + w},${y + h - r} V${y} Z`;
  if (end === "right")
    return `M${x},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x} Z`;
  return `M${x + w},${y} H${x + r} Q${x},${y} ${x},${y + r} V${y + h - r} Q${x},${y + h} ${x + r},${y + h} H${x + w} Z`;
};

/** Lays out legend items in rows that wrap at the available width. */
const legendLayout = (names: string[], width: number) => {
  const items: { name: string; x: number; row: number }[] = [];
  let x = 0;
  let row = 0;
  for (const name of names) {
    const label = fit(name, 160);
    const size = 18 + textWidth(label) + 16;
    if (x > 0 && x + size > width) {
      x = 0;
      row += 1;
    }
    items.push({ name: label, x, row });
    x += size;
  }
  return { items, height: names.length ? (row + 1) * 20 : 0 };
};

/** The tooltip, drawn in HTML over the chart so it never ends up in a download. */
const Tooltip = ({
  tip,
  width,
  theme,
}: {
  tip: Tip;
  width: number;
  theme: ChartTheme;
}) => {
  const left = Math.min(Math.max(8, tip.x + 14), width - 188);
  return (
    <div
      className="pointer-events-none absolute z-10 w-max max-w-[180px] rounded-md border px-2.5 py-2 text-xs shadow-md"
      style={{
        left,
        top: Math.max(4, tip.y - 12),
        background: theme.surface,
        borderColor: theme.grid,
        color: theme.ink,
      }}
      role="status"
    >
      <p className="mb-1 break-all" style={{ color: theme.secondary }}>
        {tip.heading}
      </p>
      <ul className="space-y-0.5">
        {tip.rows.map((row) => (
          <li key={row.name} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={
                row.line
                  ? "h-0.5 w-3 shrink-0 rounded-full"
                  : "size-2 shrink-0 rounded-full"
              }
              style={{ background: row.color }}
            />
            <strong className="font-semibold tabular-nums">{row.value}</strong>
            <span className="truncate" style={{ color: theme.secondary }}>
              {row.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** Column, bar and line charts: categories on one axis, values from zero on the other. */
const CategoryChart = ({
  data,
  kind,
  width,
  theme,
  title,
  xLabel,
  yLabel,
  svgRef,
}: ChartProps & { data: CategoryData }) => {
  const [active, setActive] = useState<number | null>(null);
  const n = data.categories.length;
  const multi = data.series.length > 1;
  const horizontal = kind === "bar";
  const legend = legendLayout(
    multi ? data.series.map((series) => series.name) : [],
    width - 32,
  );
  const all = data.series.flatMap((series) =>
    series.values.filter((value): value is number => value !== null),
  );
  const ticks = niceTicks(
    Math.min(0, ...all),
    Math.max(0, ...all),
    horizontal ? 4 : 5,
  );
  const [low, high] = [ticks[0], ticks[ticks.length - 1]];
  const compact = Math.max(Math.abs(low), Math.abs(high)) >= 10_000;
  const tickText = ticks.map((tick) => formatTick(tick, compact));
  const shortLabels = axisLabels(data.categories);
  const showValues =
    !multi && (horizontal ? n <= 25 : n <= 10) && kind !== "line";

  const top = 12 + (title ? 30 : 0) + (legend.height ? legend.height + 8 : 0);
  const labelWidth = horizontal
    ? Math.min(
        width * 0.32,
        Math.max(...shortLabels.map((c) => textWidth(c))) + 10,
      )
    : 0;
  const left =
    16 +
    (yLabel ? 20 : 0) +
    (horizontal
      ? labelWidth
      : Math.max(...tickText.map((t) => textWidth(t))) + 8);
  const right = horizontal && showValues ? 64 : 20;
  const rowHeight =
    Math.max(
      BAR,
      data.series.length * (BAR - 6) + (data.series.length - 1) * GAP,
    ) + 12;
  const plotHeight = horizontal ? n * rowHeight : 280;
  const bottom = 30 + (xLabel ? 22 : 0);
  const height = top + plotHeight + bottom;
  const plotWidth = Math.max(40, width - left - right);

  /** Maps a value to a pixel position along the value axis. */
  const scale = (value: number) =>
    horizontal
      ? left + ((value - low) / (high - low)) * plotWidth
      : top + plotHeight - ((value - low) / (high - low)) * plotHeight;
  const zero = scale(0);
  const band = (horizontal ? plotHeight : plotWidth) / Math.max(1, n);
  /** Centre of a category along the category axis. */
  const centre = (index: number) =>
    kind === "line"
      ? left + (n === 1 ? plotWidth / 2 : (index * plotWidth) / (n - 1))
      : (horizontal ? top : left) + band * (index + 0.5);
  const barSize = Math.min(
    BAR,
    (band * 0.75 - (data.series.length - 1) * GAP) / data.series.length,
  );
  const group = barSize * data.series.length + GAP * (data.series.length - 1);
  const every = horizontal
    ? 1
    : Math.max(
        1,
        Math.ceil(
          44 / (kind === "line" ? plotWidth / Math.max(1, n - 1) : band),
        ),
      );

  /** Picks the category under the pointer. */
  const onPointer = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const position = horizontal
      ? event.clientY - box.top - top
      : event.clientX - box.left - left;
    const index =
      kind === "line" && n > 1
        ? Math.round((position / plotWidth) * (n - 1))
        : Math.floor(position / band);
    setActive(
      index >= 0 &&
        index < n &&
        (horizontal ? event.clientX - box.left > 8 : true)
        ? index
        : null,
    );
  };
  /** Moves between categories with the arrow keys. */
  const onKey = (event: KeyboardEvent<SVGSVGElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    setActive((current) =>
      current === null ? 0 : Math.min(n - 1, Math.max(0, current + step)),
    );
  };

  const tip: Tip | null =
    active !== null && active < n
      ? {
          x: horizontal
            ? Math.min(
                width - 190,
                scale(
                  Math.max(0, ...data.series.map((s) => s.values[active] ?? 0)),
                ),
              )
            : centre(active),
          y: horizontal ? centre(active) : top + 8,
          heading: data.categories[active],
          rows: data.series.map((series, position) => ({
            color: theme.series[position],
            name: series.name,
            value: formatValue(series.values[active]),
            line: kind === "line",
          })),
        }
      : null;

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fontFamily={FONT}
        role="img"
        aria-label={`${title || "Chart"}: ${data.series.map((s) => s.name).join(", ")} by ${data.xName}, ${n} ${n === 1 ? "group" : "groups"}. Use the arrow keys to read values, or switch to the table view.`}
        tabIndex={0}
        className="block touch-pan-y rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
        onPointerMove={onPointer}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onFocus={() => setActive((current) => current ?? 0)}
        onBlur={() => setActive(null)}
      >
        <rect width={width} height={height} fill={theme.surface} />
        {title && (
          <text x={16} y={26} fontSize={15} fontWeight={600} fill={theme.ink}>
            {fit(title, width - 32)}
          </text>
        )}
        {legend.items.map((item, index) => (
          <g
            key={item.name + index}
            transform={`translate(${16 + item.x},${12 + (title ? 30 : 0) + item.row * 20})`}
          >
            {kind === "line" ? (
              <line
                x1={0}
                x2={12}
                y1={7}
                y2={7}
                stroke={theme.series[index]}
                strokeWidth={2}
                strokeLinecap="round"
              />
            ) : (
              <rect
                width={12}
                height={12}
                y={1}
                rx={3}
                fill={theme.series[index]}
              />
            )}
            <text x={18} y={11} fontSize={TICK} fill={theme.secondary}>
              {item.name}
            </text>
          </g>
        ))}

        {active !== null && kind !== "line" && (
          <rect
            data-hover=""
            x={horizontal ? left - 4 : left + band * active}
            y={horizontal ? top + band * active : top}
            width={horizontal ? plotWidth + 8 : band}
            height={horizontal ? band : plotHeight}
            fill={theme.hover}
          />
        )}

        {ticks.map((tick, index) => {
          const at = scale(tick);
          return (
            <g key={tick}>
              {horizontal ? (
                <line
                  x1={at}
                  x2={at}
                  y1={top}
                  y2={top + plotHeight}
                  stroke={tick === 0 ? theme.axis : theme.grid}
                  strokeWidth={1}
                />
              ) : (
                <line
                  x1={left}
                  x2={left + plotWidth}
                  y1={at}
                  y2={at}
                  stroke={tick === 0 ? theme.axis : theme.grid}
                  strokeWidth={1}
                />
              )}
              <text
                x={horizontal ? at : left - 8}
                y={horizontal ? top + plotHeight + 18 : at + 4}
                fontSize={TICK}
                fill={theme.secondary}
                textAnchor={horizontal ? "middle" : "end"}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {tickText[index]}
              </text>
            </g>
          );
        })}

        {data.categories.map(
          (_, index) =>
            index % every === 0 && (
              <text
                key={index}
                x={horizontal ? left - 8 : centre(index)}
                y={horizontal ? centre(index) + 4 : top + plotHeight + 18}
                fontSize={TICK}
                fill={theme.secondary}
                textAnchor={horizontal ? "end" : "middle"}
              >
                {fit(
                  shortLabels[index],
                  horizontal
                    ? labelWidth - 6
                    : (kind === "line"
                        ? plotWidth / Math.max(1, n - 1)
                        : band) *
                        every -
                        6,
                )}
              </text>
            ),
        )}

        {kind === "line"
          ? data.series.map((series, position) => {
              const color = theme.series[position];
              const parts: string[] = [];
              let open = false;
              series.values.forEach((value, index) => {
                if (value === null) {
                  open = false;
                  return;
                }
                parts.push(
                  `${open ? "L" : "M"}${centre(index)},${scale(value)}`,
                );
                open = true;
              });
              return (
                <g key={series.name + position}>
                  <path
                    d={parts.join(" ")}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {(n <= 60 || active !== null) &&
                    series.values.map(
                      (value, index) =>
                        value !== null &&
                        (n <= 60 || index === active) && (
                          <circle
                            key={index}
                            cx={centre(index)}
                            cy={scale(value)}
                            r={index === active ? 5 : 4}
                            fill={color}
                            stroke={theme.surface}
                            strokeWidth={2}
                          />
                        ),
                    )}
                </g>
              );
            })
          : data.series.map((series, position) =>
              series.values.map((value, index) => {
                if (value === null || value === 0) return null;
                const offset =
                  centre(index) - group / 2 + position * (barSize + GAP);
                const at = scale(value);
                const length = Math.abs(at - zero);
                return (
                  <path
                    key={`${position}-${index}`}
                    d={
                      horizontal
                        ? barPath(
                            Math.min(at, zero),
                            offset,
                            length,
                            barSize,
                            value >= 0 ? "right" : "left",
                          )
                        : barPath(
                            offset,
                            Math.min(at, zero),
                            barSize,
                            length,
                            value >= 0 ? "top" : "bottom",
                          )
                    }
                    fill={theme.series[position]}
                  />
                );
              }),
            )}

        {showValues &&
          data.series[0].values.map((value, index) => {
            if (value === null) return null;
            const at = scale(value);
            const label = formatTick(value, Math.abs(value) >= 100_000);
            if (!horizontal && textWidth(label) > band - 2) return null;
            return (
              <text
                key={index}
                x={horizontal ? (value >= 0 ? at + 6 : at - 6) : centre(index)}
                y={
                  horizontal ? centre(index) + 4 : value >= 0 ? at - 6 : at + 16
                }
                fontSize={TICK}
                fill={theme.ink}
                textAnchor={
                  horizontal ? (value >= 0 ? "start" : "end") : "middle"
                }
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {label}
              </text>
            );
          })}

        {kind === "line" && active !== null && (
          <line
            data-hover=""
            x1={centre(active)}
            x2={centre(active)}
            y1={top}
            y2={top + plotHeight}
            stroke={theme.axis}
            strokeWidth={1}
          />
        )}

        {xLabel && (
          <text
            x={horizontal ? left + plotWidth / 2 : left + plotWidth / 2}
            y={height - 10}
            fontSize={TICK}
            fill={theme.secondary}
            textAnchor="middle"
          >
            {fit(horizontal ? yLabel || xLabel : xLabel, plotWidth)}
          </text>
        )}
        {yLabel && !horizontal && (
          <text
            transform={`translate(16,${top + plotHeight / 2}) rotate(-90)`}
            fontSize={TICK}
            fill={theme.secondary}
            textAnchor="middle"
          >
            {fit(yLabel, plotHeight)}
          </text>
        )}
      </svg>
      {tip && <Tooltip tip={tip} width={width} theme={theme} />}
    </div>
  );
};

/** Donut chart for one series: each slice a share of the total, with the total in the middle. */
const PieChart = ({
  data,
  width,
  theme,
  title,
  svgRef,
}: ChartProps & { data: CategoryData }) => {
  const [active, setActive] = useState<number | null>(null);
  const slices = data.categories
    .map((name, index) => ({
      name,
      value: data.series[0]?.values[index] ?? 0,
      index,
    }))
    .filter((slice) => slice.value > 0);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const side = width >= 520;
  const top = 12 + (title ? 30 : 0);
  const radius = Math.min(side ? (width - 32) * 0.28 : (width - 32) / 2, 130);
  const legendRows = slices.length * 22;
  const height =
    top +
    (side ? Math.max(radius * 2, legendRows) : radius * 2 + 16 + legendRows) +
    20;
  const cx = 16 + radius + (side ? 8 : (width - 32) / 2 - radius);
  const cy = top + radius + 4;
  const inner = radius * 0.6;

  /** Point on a circle at a fraction of a turn, starting at twelve o'clock. */
  const point = (fraction: number, r: number) => {
    const angle = fraction * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };
  const starts = slices.map(
    (_, index) =>
      slices.slice(0, index).reduce((sum, slice) => sum + slice.value, 0) /
      total,
  );
  const arcs = slices.map((slice, index) => {
    const share = slice.value / total;
    const start = starts[index];
    const end = start + share;
    const large = share > 0.5 ? 1 : 0;
    const [x1, y1] = point(start, radius);
    const [x2, y2] = point(Math.min(end, start + 0.99999), radius);
    const [x3, y3] = point(Math.min(end, start + 0.99999), inner);
    const [x4, y4] = point(start, inner);
    const path = `M${x1},${y1} A${radius},${radius} 0 ${large} 1 ${x2},${y2} L${x3},${y3} A${inner},${inner} 0 ${large} 0 ${x4},${y4} Z`;
    return { ...slice, share, path };
  });
  const legendX = side ? cx + radius + 32 : 16;
  const legendY = side ? cy - legendRows / 2 + 11 : cy + radius + 26;
  const current = active === null ? null : arcs[active];

  /** Moves between slices with the arrow keys. */
  const onKey = (event: KeyboardEvent<SVGSVGElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    setActive((value) =>
      value === null ? 0 : (value + step + arcs.length) % arcs.length,
    );
  };

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fontFamily={FONT}
        role="img"
        aria-label={`${title || "Pie chart"}: ${arcs.map((arc) => `${arc.name} ${Math.round(arc.share * 100)}%`).join(", ")}`}
        tabIndex={0}
        className="block rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
        onKeyDown={onKey}
        onFocus={() => setActive((value) => value ?? 0)}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
      >
        <rect width={width} height={height} fill={theme.surface} />
        {title && (
          <text x={16} y={26} fontSize={15} fontWeight={600} fill={theme.ink}>
            {fit(title, width - 32)}
          </text>
        )}
        {arcs.map((arc, index) => (
          <path
            key={arc.name}
            d={arc.path}
            fill={theme.series[arc.index % theme.series.length]}
            stroke={theme.surface}
            strokeWidth={2}
            strokeLinejoin="round"
            opacity={active === null || active === index ? 1 : 0.55}
            onPointerEnter={() => setActive(index)}
          />
        ))}
        <text
          x={cx}
          y={cy - 2}
          fontSize={20}
          fontWeight={600}
          fill={theme.ink}
          textAnchor="middle"
        >
          {formatTick(
            current ? current.value : total,
            (current ? current.value : total) >= 100_000,
          )}
        </text>
        <text
          x={cx}
          y={cy + 16}
          fontSize={TICK}
          fill={theme.secondary}
          textAnchor="middle"
        >
          {current ? fit(current.name, inner * 1.6) : "Total"}
        </text>
        {arcs.map((arc, index) => (
          <g
            key={arc.name}
            transform={`translate(${legendX},${legendY + index * 22})`}
            onPointerEnter={() => setActive(index)}
          >
            <rect
              y={-10}
              width={12}
              height={12}
              rx={3}
              fill={theme.series[arc.index % theme.series.length]}
            />
            <text x={18} fontSize={TICK} fill={theme.secondary}>
              {fit(arc.name, Math.max(60, width - legendX - 80))}
            </text>
            <text
              x={width - legendX - 16}
              fontSize={TICK}
              fill={theme.ink}
              textAnchor="end"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {Math.round(arc.share * 1000) / 10}%
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

/** Scatter plot: up to three number series against a number axis, with nearest-point hover. */
const ScatterChart = ({
  data,
  width,
  theme,
  title,
  xLabel,
  yLabel,
  svgRef,
}: ChartProps & { data: ScatterData }) => {
  const [active, setActive] = useState<{
    series: number;
    point: number;
  } | null>(null);
  const points = data.series.flatMap((series) => series.points);
  const multi = data.series.length > 1;
  const legend = legendLayout(
    multi ? data.series.map((series) => series.name) : [],
    width - 32,
  );
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const xTicks = points.length
    ? rangeTicks(Math.min(...xs), Math.max(...xs))
    : [0, 1];
  const yTicks = points.length
    ? rangeTicks(Math.min(...ys), Math.max(...ys))
    : [0, 1];
  const yCompact = Math.max(...yTicks.map(Math.abs)) >= 10_000;
  const xCompact = Math.max(...xTicks.map(Math.abs)) >= 1_000_000;
  const yText = yTicks.map((tick) => formatTick(tick, yCompact));
  const top = 12 + (title ? 30 : 0) + (legend.height ? legend.height + 8 : 0);
  const left =
    16 + (yLabel ? 20 : 0) + Math.max(...yText.map((t) => textWidth(t))) + 8;
  const plotWidth = Math.max(40, width - left - 24);
  const plotHeight = 300;
  const height = top + plotHeight + 30 + (xLabel ? 22 : 0);
  const [x0, x1] = [xTicks[0], xTicks[xTicks.length - 1]];
  const [y0, y1] = [yTicks[0], yTicks[yTicks.length - 1]];
  /** Pixel x for a value. */
  const sx = (value: number) =>
    left + ((value - x0) / (x1 - x0 || 1)) * plotWidth;
  /** Pixel y for a value. */
  const sy = (value: number) =>
    top + plotHeight - ((value - y0) / (y1 - y0 || 1)) * plotHeight;
  const every = Math.max(
    1,
    Math.ceil(
      Math.max(...xTicks.map((t) => textWidth(formatTick(t, xCompact)))) /
        (plotWidth / xTicks.length - 8),
    ),
  );

  /** Finds the point nearest the pointer, within 24px. */
  const onPointer = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - box.left;
    const py = event.clientY - box.top;
    let best: { series: number; point: number } | null = null;
    let distance = 24 * 24;
    data.series.forEach((series, s) =>
      series.points.forEach((point, p) => {
        const d = (sx(point.x) - px) ** 2 + (sy(point.y) - py) ** 2;
        if (d < distance) {
          distance = d;
          best = { series: s, point: p };
        }
      }),
    );
    setActive(best);
  };
  /** Steps through points with the arrow keys. */
  const onKey = (event: KeyboardEvent<SVGSVGElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    setActive((current) => {
      if (!current)
        return data.series[0]?.points.length ? { series: 0, point: 0 } : null;
      const length = data.series[current.series].points.length;
      return {
        series: current.series,
        point: (current.point + step + length) % length,
      };
    });
  };
  const point = active && data.series[active.series]?.points[active.point];

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fontFamily={FONT}
        role="img"
        aria-label={`${title || "Scatter plot"}: ${data.series.map((s) => s.name).join(", ")} against ${data.xName}, ${points.length} points.`}
        tabIndex={0}
        className="block touch-pan-y rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
        onPointerMove={onPointer}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
      >
        <rect width={width} height={height} fill={theme.surface} />
        {title && (
          <text x={16} y={26} fontSize={15} fontWeight={600} fill={theme.ink}>
            {fit(title, width - 32)}
          </text>
        )}
        {legend.items.map((item, index) => (
          <g
            key={item.name + index}
            transform={`translate(${16 + item.x},${12 + (title ? 30 : 0) + item.row * 20})`}
          >
            <circle cx={6} cy={7} r={5} fill={theme.series[index]} />
            <text x={18} y={11} fontSize={TICK} fill={theme.secondary}>
              {item.name}
            </text>
          </g>
        ))}
        {yTicks.map((tick, index) => (
          <g key={`y${tick}`}>
            <line
              x1={left}
              x2={left + plotWidth}
              y1={sy(tick)}
              y2={sy(tick)}
              stroke={index === 0 ? theme.axis : theme.grid}
              strokeWidth={1}
            />
            <text
              x={left - 8}
              y={sy(tick) + 4}
              fontSize={TICK}
              fill={theme.secondary}
              textAnchor="end"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {yText[index]}
            </text>
          </g>
        ))}
        {xTicks.map((tick, index) => (
          <g key={`x${tick}`}>
            <line
              x1={sx(tick)}
              x2={sx(tick)}
              y1={top}
              y2={top + plotHeight}
              stroke={index === 0 ? theme.axis : theme.grid}
              strokeWidth={1}
            />
            {index % every === 0 && (
              <text
                x={sx(tick)}
                y={top + plotHeight + 18}
                fontSize={TICK}
                fill={theme.secondary}
                textAnchor="middle"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatTick(tick, xCompact)}
              </text>
            )}
          </g>
        ))}
        {data.series.map((series, s) => (
          <g
            key={series.name + s}
            fill={theme.series[s]}
            stroke={theme.surface}
            strokeWidth={2}
          >
            {series.points.map((p, index) => (
              <circle
                key={index}
                cx={sx(p.x)}
                cy={sy(p.y)}
                r={active?.series === s && active.point === index ? 6 : 4}
              />
            ))}
          </g>
        ))}
        {xLabel && (
          <text
            x={left + plotWidth / 2}
            y={height - 10}
            fontSize={TICK}
            fill={theme.secondary}
            textAnchor="middle"
          >
            {fit(xLabel, plotWidth)}
          </text>
        )}
        {yLabel && (
          <text
            transform={`translate(16,${top + plotHeight / 2}) rotate(-90)`}
            fontSize={TICK}
            fill={theme.secondary}
            textAnchor="middle"
          >
            {fit(yLabel, plotHeight)}
          </text>
        )}
      </svg>
      {point && active && (
        <Tooltip
          width={width}
          theme={theme}
          tip={{
            x: sx(point.x),
            y: sy(point.y) - 40,
            heading: `Row ${point.row} · ${data.xName} ${formatValue(point.x)}`,
            rows: [
              {
                color: theme.series[active.series],
                name: data.series[active.series].name,
                value: formatValue(point.y),
                line: false,
              },
            ],
          }}
        />
      )}
    </div>
  );
};

/** Draws the chosen chart type. */
export const Chart = (props: ChartProps) => {
  if (props.data.kind === "scatter")
    return <ScatterChart {...props} data={props.data} />;
  if (props.kind === "pie") return <PieChart {...props} data={props.data} />;
  return <CategoryChart {...props} data={props.data} />;
};
