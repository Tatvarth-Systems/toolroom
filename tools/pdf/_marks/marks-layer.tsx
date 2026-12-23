import { cn } from "@/lib/utils";

import type { Size } from "../_kit/paper";
import { cssFamily } from "./fonts";
import { isWritable, tidyLine } from "./letters";
import {
  arrowOf,
  LEADING,
  placeStrokes,
  smooth,
  type InkMark,
  type Mark,
  type Point,
} from "./marks";

/** Addresses of pictures by their name in the marks. */
export type PictureUrls = Readonly<Record<string, string>>;

/** Writes points for the path of an SVG. */
const at = (...points: readonly Point[]): string =>
  points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");

/** Writes the strokes of a pen as an SVG path. */
export const inkPath = (mark: InkMark): string =>
  placeStrokes(mark)
    .map((stroke) => {
      const { start, bends } = smooth(stroke);
      return `M${at(start)}${bends.map((bend) => `C${at(...bend)}`).join("")}`;
    })
    .join("");

/** Draws one mark the way it will be in the file. */
export const MarkView = ({
  mark,
  pictures = {},
}: {
  mark: Mark;
  pictures?: PictureUrls;
}) => {
  const { opacity, turn } = mark;
  const shared = {
    opacity,
    transform: turn && `rotate(${turn.angle} ${turn.x} ${turn.y})`,
  };
  if (mark.kind === "text")
    return (
      <g {...shared}>
        {mark.cover && (
          <rect
            x={mark.cover.x}
            y={mark.cover.y}
            width={mark.cover.width}
            height={mark.cover.height}
            fill={mark.cover.color}
          />
        )}
        {mark.lines.map((line, row) => {
          const text = tidyLine(line);
          return (
            <text
              key={row}
              x={mark.x}
              y={mark.y + row * mark.size * LEADING}
              fill={mark.color}
              textAnchor={mark.align ?? "start"}
              style={{
                fontFamily: cssFamily(mark.font),
                fontSize: `${mark.size}px`,
                fontWeight: mark.bold ? 700 : 400,
                fontStyle: mark.italic ? "italic" : "normal",
                whiteSpace: "pre",
                ...(isWritable(text) && {
                  fontKerning: "none",
                  fontVariantLigatures: "none",
                }),
              }}
            >
              {text}
            </text>
          );
        })}
      </g>
    );
  if (mark.kind === "picture")
    return (
      <image
        {...shared}
        href={pictures[mark.picture]}
        x={mark.x}
        y={mark.y}
        width={mark.width}
        height={mark.height}
        preserveAspectRatio="none"
      />
    );
  if (mark.kind === "shape") {
    const { x, y, width, height } = mark;
    const look = {
      ...shared,
      fill: mark.fill ?? "none",
      stroke: mark.stroke,
      strokeWidth: mark.thickness,
      className: cn(mark.marker && "mix-blend-multiply"),
    };
    return mark.shape === "box" ? (
      <rect {...look} x={x} y={y} width={width} height={height} />
    ) : (
      <ellipse
        {...look}
        cx={x + width / 2}
        cy={y + height / 2}
        rx={width / 2}
        ry={height / 2}
      />
    );
  }
  if (mark.kind === "line") {
    const arrow = mark.arrow ? arrowOf(mark) : undefined;
    return (
      <g {...shared} stroke={mark.stroke} fill={mark.stroke}>
        <path
          d={`M${at(mark.from)}L${at(arrow?.end ?? mark.to)}`}
          strokeWidth={mark.thickness}
          strokeLinecap={arrow ? "butt" : "round"}
        />
        {arrow && <path d={`M${at(...arrow.head)}Z`} stroke="none" />}
      </g>
    );
  }
  return (
    <path
      {...shared}
      d={inkPath(mark)}
      fill="none"
      stroke={mark.stroke}
      strokeWidth={mark.thickness}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};

/** Shows marks on top of a page picture, at any size. */
export const MarksLayer = ({
  size,
  marks,
  pictures,
  under,
}: {
  /** Size of the page in points. */
  size: Size;
  marks: readonly Mark[];
  pictures?: PictureUrls;
  /** Lets the page show through, for marks that go below it. */
  under?: boolean;
}) => (
  <svg
    viewBox={`0 0 ${size.width} ${size.height}`}
    aria-hidden="true"
    data-testid="marks"
    className={cn(
      "pointer-events-none absolute inset-0 size-full",
      under && "mix-blend-multiply",
    )}
  >
    {marks.map((mark, index) => (
      <MarkView key={index} mark={mark} pictures={pictures} />
    ))}
  </svg>
);
