"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Eraser, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import { smooth, type Point } from "../_marks/marks";

/** Writes one stroke as an SVG path. */
const pathOf = (stroke: readonly Point[]): string => {
  if (stroke.length === 1) return `M${stroke[0]}l0.01 0`;
  const { start, bends } = smooth(stroke);
  return `M${start}${bends.map((bend) => `C${bend.flat().join(" ")}`).join("")}`;
};

/** Area to sign on with a mouse, a pen or a finger. */
export const DrawPad = ({
  strokes,
  onChange,
  color,
  thickness,
}: {
  strokes: readonly (readonly Point[])[];
  onChange: (strokes: readonly (readonly Point[])[]) => void;
  color: string;
  thickness: number;
}) => {
  const [live, setLive] = useState<readonly Point[]>();
  const points = useRef<Point[] | null>(null);

  /** Finds the pointer inside the area, in pixels. */
  const locate = (event: PointerEvent<SVGSVGElement>): Point => {
    const area = event.currentTarget.getBoundingClientRect();
    return [event.clientX - area.left, event.clientY - area.top];
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <svg
          data-testid="pad"
          role="img"
          aria-label="Area to draw your signature in"
          onPointerDown={(event) => {
            if (event.button !== 0 || !event.isPrimary) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            points.current = [locate(event)];
            setLive(points.current);
          }}
          onPointerMove={(event) => {
            if (!points.current) return;
            const at = locate(event);
            const last = points.current[points.current.length - 1];
            if (Math.hypot(at[0] - last[0], at[1] - last[1]) < 2.5) return;
            points.current = [...points.current, at];
            setLive(points.current);
          }}
          onPointerUp={() => {
            if (points.current) onChange([...strokes, points.current]);
            points.current = null;
            setLive(undefined);
          }}
          onPointerCancel={() => {
            points.current = null;
            setLive(undefined);
          }}
          className="block h-48 w-full cursor-crosshair touch-none rounded-lg border-2 border-dashed border-border-strong bg-white select-none"
        >
          <g
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {[...strokes, ...(live ? [live] : [])].map((stroke, index) => (
              <path key={index} d={pathOf(stroke)} />
            ))}
          </g>
        </svg>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 bottom-12 border-b border-stone-300"
        />
        {!strokes.length && !live && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center text-sm text-stone-500">
            Sign here with your finger, a pen or the mouse
          </p>
        )}
      </div>
      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="sm"
          disabled={!strokes.length}
          onClick={() => onChange(strokes.slice(0, -1))}
        >
          <Undo2 aria-hidden="true" />
          Undo stroke
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!strokes.length}
          onClick={() => onChange([])}
        >
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>
    </div>
  );
};
