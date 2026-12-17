"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";

import { formatMoney, formatNumber } from "@/lib/money";

import { axisTicks, niceCeil, profitAt } from "./logic";

/** Width used on the server and until the real one is measured. */
const INITIAL_WIDTH = 640;
const HEIGHT = 300;
const PAD = { top: 16, right: 16, bottom: 40, left: 58 };
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

/** Shortens rupee amounts for the axis, e.g. ₹1.5L or ₹2Cr. */
const compactRupees = (value: number): string => {
  if (value >= 1e7) return `₹${formatNumber(value / 1e7, 2)}Cr`;
  if (value >= 1e5) return `₹${formatNumber(value / 1e5, 2)}L`;
  return formatMoney(value);
};

/** Line chart of sales against total cost, with the break-even point and a movable marker for any sales level. */
export const BreakEvenChart = ({
  fixedCosts,
  price,
  variableCost,
  breakEvenUnits,
  maxUnits,
  units,
  onUnitsChange,
}: {
  fixedCosts: number;
  price: number;
  variableCost: number;
  breakEvenUnits: number;
  maxUnits: number;
  units: number;
  onUnitsChange: (units: number) => void;
}) => {
  const sliderId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(INITIAL_WIDTH);

  // Draws at the real width, so labels keep their size on phones instead of shrinking with the chart.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(240, Math.round(entry.contentRect.width))),
    );
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  const plotWidth = width - PAD.left - PAD.right;
  const costs = { fixedCosts, price, variableCost };
  const end = profitAt(maxUnits, costs);
  const maxMoney = niceCeil(Math.max(end.revenue, end.cost));
  const now = profitAt(units, costs);

  /** Converts units sold to a horizontal position. */
  const x = (value: number) => PAD.left + (value / maxUnits) * plotWidth;
  /** Converts rupees to a vertical position. */
  const y = (value: number) => PAD.top + PLOT_H - (value / maxMoney) * PLOT_H;

  /** Moves the marker to the sales level under the pointer. */
  const follow = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const svgX = ((event.clientX - box.left) / box.width) * width;
    const share = Math.min(1, Math.max(0, (svgX - PAD.left) / plotWidth));
    onUnitsChange(Math.round(share * maxUnits));
  };

  const outcome =
    now.profit === 0
      ? "you break even"
      : `${formatMoney(Math.abs(now.profit))} ${now.profit > 0 ? "profit" : "loss"}`;
  const breakEvenMoney = breakEvenUnits * price;
  const label = `Break-even: ${formatNumber(breakEvenUnits)}`;
  // Moves the label to the left of the point when it wouldn't fit on the right (about 7.5px a character).
  const labelLeft =
    x(breakEvenUnits) + 12 + label.length * 7.5 > width - PAD.right;

  return (
    <figure className="space-y-3">
      <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <span className="font-semibold">
          Sales against total cost, per month
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted">
          <span
            aria-hidden="true"
            className="h-0.5 w-4 rounded-full bg-chart-1"
          />
          Sales
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted">
          <span
            aria-hidden="true"
            className="h-0.5 w-4 rounded-full bg-chart-2"
          />
          Total cost
        </span>
      </figcaption>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        height={HEIGHT}
        role="img"
        aria-label={`Sales and total cost lines cross at ${formatNumber(breakEvenUnits)} units, worth ${formatMoney(breakEvenMoney)}.`}
        className="w-full touch-pan-y select-none"
        onPointerMove={follow}
        onPointerDown={follow}
      >
        {axisTicks(maxMoney).map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={width - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              className="stroke-border"
            />
            <text
              x={PAD.left - 8}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-muted text-[12px] tabular-nums"
            >
              {compactRupees(tick)}
            </text>
          </g>
        ))}
        {axisTicks(maxUnits).map((tick) => (
          <text
            key={tick}
            x={x(tick)}
            y={HEIGHT - PAD.bottom + 18}
            textAnchor={tick === maxUnits ? "end" : "middle"}
            className="fill-muted text-[12px] tabular-nums"
          >
            {formatNumber(tick, 1)}
          </text>
        ))}
        <text
          x={PAD.left + plotWidth / 2}
          y={HEIGHT - 4}
          textAnchor="middle"
          className="fill-muted text-[12px]"
        >
          Units sold per month
        </text>

        <line
          x1={x(units)}
          x2={x(units)}
          y1={PAD.top}
          y2={PAD.top + PLOT_H}
          className="stroke-border-strong"
        />
        <line
          x1={x(0)}
          y1={y(fixedCosts)}
          x2={x(maxUnits)}
          y2={y(end.cost)}
          strokeWidth={2}
          strokeLinecap="round"
          className="stroke-chart-2"
        />
        <line
          x1={x(0)}
          y1={y(0)}
          x2={x(maxUnits)}
          y2={y(end.revenue)}
          strokeWidth={2}
          strokeLinecap="round"
          className="stroke-chart-1"
        />
        <circle
          cx={x(units)}
          cy={y(now.cost)}
          r={4.5}
          strokeWidth={2}
          className="fill-chart-2 stroke-surface"
        />
        <circle
          cx={x(units)}
          cy={y(now.revenue)}
          r={4.5}
          strokeWidth={2}
          className="fill-chart-1 stroke-surface"
        />
        <circle
          cx={x(breakEvenUnits)}
          cy={y(breakEvenMoney)}
          r={6}
          strokeWidth={2}
          className="fill-foreground stroke-surface"
        />
        <text
          x={x(breakEvenUnits) + (labelLeft ? -12 : 12)}
          y={y(breakEvenMoney) + (labelLeft ? -10 : 18)}
          textAnchor={labelLeft ? "end" : "start"}
          className="fill-foreground text-[13px] font-semibold"
        >
          {label}
        </text>
      </svg>

      <div className="space-y-2 rounded-md border border-border bg-surface-muted px-4 py-3">
        <label htmlFor={sliderId} className="block text-sm">
          If you sell{" "}
          <strong className="tabular-nums">{formatNumber(units)}</strong> units:{" "}
          <strong className="tabular-nums">{outcome}</strong>
          <span className="block text-xs text-muted tabular-nums">
            {formatMoney(now.revenue)} sales − {formatMoney(now.cost)} costs
          </span>
        </label>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={maxUnits}
          step={1}
          value={units}
          onChange={(event) => onUnitsChange(Number(event.target.value))}
          aria-valuetext={`${formatNumber(units)} units: ${outcome}`}
          className="w-full cursor-pointer accent-accent"
        />
      </div>
    </figure>
  );
};
