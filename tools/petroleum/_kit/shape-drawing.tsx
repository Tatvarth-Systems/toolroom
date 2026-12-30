import { useMemo } from "react";

import { formatNumber } from "@/lib/money";

import { metresPerDegree, wrapLongitude, type Position } from "./geodesy";

export type DrawnShape = {
  kind: "point" | "line" | "area";
  parts: readonly (readonly Position[])[];
  /** Shown next to a point. */
  label?: string;
  /** Drawn in the accent colour, for what the visitor asked about. */
  strong?: boolean;
};

const WIDTH = 640;
const HEIGHT = 360;
const EDGE = 28;
/** Corners drawn for one part; more can't be seen at this size. */
const MOST_CORNERS = 1500;
/** Labels beyond this number would only cover each other. */
const MOST_LABELS = 24;
/** Points beyond this number would slow the page down. */
const MOST_POINTS = 2000;

/** Thins out a long line, keeping both ends. */
const thin = <T,>(list: readonly T[], most: number): readonly T[] => {
  if (list.length <= most) return list;
  const step = (list.length - 1) / (most - 1);
  return Array.from(
    { length: most },
    (_, index) => list[Math.round(index * step)],
  );
};

/** Finds a round length of 1, 2 or 5 for the scale bar. */
const roundLength = (metres: number): number => {
  const power = 10 ** Math.floor(Math.log10(metres));
  return ([5, 2, 1].find((step) => step * power <= metres) ?? 1) * power;
};

/** Draws places on plain paper, north up. There is no map behind it, because loading one would tell its server the location. */
export const ShapeDrawing = ({
  shapes,
  label,
}: {
  shapes: readonly DrawnShape[];
  label: string;
}) => {
  const view = useMemo(() => {
    const first = shapes[0]?.parts[0]?.[0];
    if (!first) return undefined;
    let [west, east, south, north] = [0, 0, first.latitude, first.latitude];
    for (const { parts } of shapes)
      for (const part of parts)
        for (const { latitude, longitude } of part) {
          // Counted from the first point, so that shapes across the date line stay whole.
          const x = wrapLongitude(longitude - first.longitude);
          west = Math.min(west, x);
          east = Math.max(east, x);
          south = Math.min(south, latitude);
          north = Math.max(north, latitude);
        }
    const metres = metresPerDegree(
      Math.max(-85, Math.min(85, (south + north) / 2)),
    );
    // A single point still needs some ground around it.
    const wide = Math.max((east - west) * metres.east, 1);
    const high = Math.max((north - south) * metres.north, 1);
    const scale = Math.min(
      (WIDTH - 2 * EDGE) / wide,
      (HEIGHT - 2 * EDGE) / high,
    );
    const left = (WIDTH - wide * scale) / 2;
    const top = (HEIGHT - high * scale) / 2;
    /** Places a position on the paper. */
    const spot = ({ latitude, longitude }: Position) => [
      left +
        (wrapLongitude(longitude - first.longitude) - west) *
          metres.east *
          scale,
      top + (north - latitude) * metres.north * scale,
    ];
    /** Writes a part as an SVG path. */
    const path = (part: readonly Position[], isClosed: boolean): string =>
      `M${thin(part, MOST_CORNERS)
        .map((position) =>
          spot(position)
            .map((value) => value.toFixed(1))
            .join(" "),
        )
        .join("L")}${isClosed ? "Z" : ""}`;
    const isSpread = wide > 1 || high > 1;
    const bar = roundLength(150 / scale);
    return {
      paths: shapes
        .filter(({ kind }) => kind !== "point")
        .map(({ kind, parts, strong }) => ({
          d: parts.map((part) => path(part, kind === "area")).join(""),
          isArea: kind === "area",
          strong,
        })),
      points: thin(
        shapes.filter(({ kind }) => kind === "point"),
        MOST_POINTS,
      ).map(({ parts, label: name, strong }) => {
        const [x, y] = spot(parts[0][0]);
        return { x, y, name, strong };
      }),
      bar: isSpread ? { metres: bar, width: bar * scale } : undefined,
    };
  }, [shapes]);
  if (!view) return null;
  const hasLabels = view.points.length <= MOST_LABELS;

  return (
    <figure className="overflow-hidden rounded-card border border-border bg-surface-muted/40">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={label}
        className="mx-auto block h-auto w-full max-w-3xl"
      >
        {view.paths.map(({ d, isArea, strong }, index) => (
          <path
            key={index}
            d={d}
            fillRule="evenodd"
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            className={`${strong ? "stroke-accent" : "stroke-muted"} ${isArea ? "fill-accent/15" : "fill-none"}`}
          />
        ))}
        {[...view.points]
          .sort((a, b) => Number(a.strong ?? 0) - Number(b.strong ?? 0))
          .map(({ x, y, name, strong }, index) => (
            <g key={index}>
              <circle
                cx={x}
                cy={y}
                r={strong ? 6 : 4}
                strokeWidth={2}
                className={`stroke-surface ${strong ? "fill-accent" : "fill-muted"}`}
              />
              {hasLabels && name && (
                <text
                  x={x > WIDTH * 0.6 ? x - 10 : x + 10}
                  y={y + 4}
                  textAnchor={x > WIDTH * 0.6 ? "end" : "start"}
                  className={`font-sans text-[22px] sm:text-[14px] ${strong ? "fill-foreground font-semibold" : "fill-muted"}`}
                >
                  {name.length > 24 ? `${name.slice(0, 23)}…` : name}
                </text>
              )}
            </g>
          ))}
        {view.bar && (
          <g className="stroke-foreground" strokeWidth={1.5} fill="none">
            <path d={`M12 ${HEIGHT - 16}v6h${view.bar.width.toFixed(1)}v-6`} />
            <text
              x={18}
              y={HEIGHT - 16}
              stroke="none"
              className="fill-foreground font-sans text-[20px] sm:text-[13px]"
            >
              {view.bar.metres >= 1000
                ? `${formatNumber(view.bar.metres / 1000)} km`
                : `${formatNumber(view.bar.metres)} m`}
            </text>
          </g>
        )}
        <g
          className="fill-foreground font-sans text-[20px] sm:text-[13px]"
          aria-hidden="true"
        >
          <path d={`M${WIDTH - 18} 10l5 14l-5 -4l-5 4z`} />
          <text x={WIDTH - 18} y={42} textAnchor="middle">
            N
          </text>
        </g>
      </svg>
      <figcaption className="border-t border-dashed border-border-strong px-4 py-2 text-xs text-muted">
        Drawn on your device, north up. There is no map behind it, so no map
        server learns the place.
      </figcaption>
    </figure>
  );
};
