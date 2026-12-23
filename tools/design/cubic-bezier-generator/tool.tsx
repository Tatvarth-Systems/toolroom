"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { useHash } from "@/tools/time/_kit/use-hash";

import { CodeOutput } from "../_kit/code-output";
import { Slider } from "../_kit/slider";
import {
  curveCss,
  CURVES,
  curveValue,
  extremes,
  moveHandle,
  PREFIX,
  progressAt,
  REACH,
  readCurve,
  writeCurve,
  type Curve,
} from "./logic";

type Motion = "move" | "grow" | "fade";

const MOTIONS = [
  { value: "move", label: "Move" },
  { value: "grow", label: "Grow" },
  { value: "fade", label: "Fade" },
] as const satisfies readonly { value: Motion; label: string }[];

const FRAMES: Record<Motion, Keyframe[]> = {
  move: [{ left: "0%" }, { left: "100%" }],
  grow: [{ scale: "0.2" }, { scale: "1" }],
  fade: [{ opacity: 0 }, { opacity: 1 }],
};

/** Size of the drawing. Up to one and a half boxes fit above each other, for curves that overshoot. */
const WIDE = 300;
const UNIT = 170;
const TALL = UNIT * (1 + 2 * REACH);

/** Turns progress into a height in the drawing. */
const drawnY = (progress: number): number => (1 + REACH - progress) * UNIT;

/** Draws a curve as a path. */
const curvePath = ([x1, y1, x2, y2]: Curve): string =>
  `M0 ${drawnY(0)}C${x1 * WIDE} ${drawnY(y1)} ${x2 * WIDE} ${drawnY(y2)} ${WIDE} ${drawnY(1)}`;

/** Shapes the speed curve of an animation with two handles and plays it. */
const CubicBezierGenerator = () => {
  const hash = useHash(PREFIX);
  const hydrated = useHydrated();
  const [edited, setEdited] = useState<Curve>();
  const [draft, setDraft] = useState<string>();
  const [duration, setDuration] = useState(800);
  const [motion, setMotion] = useState<Motion>("move");
  const area = useRef<HTMLDivElement>(null);
  const mine = useRef<HTMLSpanElement>(null);
  const linear = useRef<HTMLSpanElement>(null);
  const curve = edited ?? readCurve(hash) ?? CURVES[4].curve;
  const { low, high } = extremes(curve);

  /** Uses a curve and keeps the page address up to date. */
  const choose = (next: Curve) => {
    setEdited(next);
    window.history.replaceState(null, "", `#${writeCurve(next)}`);
  };

  /** Runs both samples at once, one with the curve and one at an even speed. */
  const play = (easing = curve) => {
    for (const [sample, timing] of [
      [mine, curveValue(easing)],
      [linear, "linear"],
    ] as const) {
      sample.current?.getAnimations().forEach((old) => old.cancel());
      sample.current?.animate(FRAMES[motion], {
        duration,
        easing: timing,
        fill: "forwards",
      });
    }
  };

  /** Follows the pointer while a handle is held down. */
  const drag = (event: PointerEvent, handle: 0 | 1) => {
    const box = area.current?.getBoundingClientRect();
    if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    choose(
      moveHandle(
        curve,
        handle,
        (event.clientX - box.left) / box.width,
        1 + REACH - ((event.clientY - box.top) / box.height) * (1 + 2 * REACH),
      ),
    );
  };

  /** Moves a handle with the arrow keys. */
  const nudge = (event: KeyboardEvent, handle: 0 | 1) => {
    const shift = {
      ArrowLeft: [-0.02, 0],
      ArrowRight: [0.02, 0],
      ArrowUp: [0, 0.02],
      ArrowDown: [0, -0.02],
    }[event.key];
    if (!shift) return;
    event.preventDefault();
    choose(
      moveHandle(
        curve,
        handle,
        curve[handle * 2] + shift[0],
        curve[handle * 2 + 1] + shift[1],
      ),
    );
  };

  /** Reads a typed or pasted curve. */
  const type = (text: string) => {
    setDraft(text);
    const next = readCurve(text);
    if (next) choose(next);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="px-3">
          <div ref={area} className="relative mx-auto max-w-80">
            <svg
              viewBox={`0 0 ${WIDE} ${TALL}`}
              className="block w-full overflow-visible"
              role="img"
              aria-label="Curve with time from left to right and progress from bottom to top"
            >
              <rect
                y={drawnY(1)}
                width={WIDE}
                height={UNIT}
                className="fill-surface-muted stroke-border-strong"
              />
              <path
                d={`M0 ${drawnY(0)}L${WIDE} ${drawnY(1)}`}
                className="stroke-border-strong"
                strokeDasharray="5 5"
              />
              <path
                d={`M0 ${drawnY(0)}L${curve[0] * WIDE} ${drawnY(curve[1])}M${WIDE} ${drawnY(1)}L${curve[2] * WIDE} ${drawnY(curve[3])}`}
                className="stroke-muted"
                strokeWidth={1.5}
              />
              <path
                d={curvePath(curve)}
                fill="none"
                className="stroke-accent"
                strokeWidth={4}
                strokeLinecap="round"
              />
            </svg>
            {([0, 1] as const).map((handle) => {
              const [x, y] = [curve[handle * 2], curve[handle * 2 + 1]];
              return (
                <button
                  key={handle}
                  type="button"
                  aria-label={`${handle ? "Second" : "First"} handle, time ${x}, progress ${y}. Drag it or use the arrow keys.`}
                  className="absolute size-7 -translate-1/2 cursor-grab touch-none rounded-full border-2 border-white bg-stone-900 shadow-md active:cursor-grabbing"
                  style={{
                    left: `${x * 100}%`,
                    top: `${(drawnY(y) / TALL) * 100}%`,
                  }}
                  onPointerDown={(event) =>
                    event.currentTarget.setPointerCapture(event.pointerId)
                  }
                  onPointerMove={(event) => drag(event, handle)}
                  onKeyDown={(event) => nudge(event, handle)}
                />
              );
            })}
          </div>
        </div>
        <div className="space-y-6">
          <div className="space-y-5 overflow-hidden rounded-lg border border-border p-4">
            {(
              [
                ["Your curve", mine, "bg-accent"],
                ["Even speed", linear, "bg-stone-400"],
              ] as const
            ).map(([name, sample, color]) => (
              <div key={name} className="space-y-2">
                <p className="text-sm font-medium">{name}</p>
                {/* The margins leave room for a curve that shoots past its goal. */}
                <div className="mx-10 h-10">
                  <div className="relative mr-10 h-full">
                    <span
                      ref={sample}
                      aria-hidden="true"
                      className={cn("absolute size-10 rounded-lg", color)}
                    />
                  </div>
                </div>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => play()}>
                <Play aria-hidden="true" />
                Play
              </Button>
              <SegmentedControl
                label="What to animate"
                options={MOTIONS}
                value={motion}
                onChange={(next) => {
                  for (const sample of [mine, linear])
                    sample.current
                      ?.getAnimations()
                      .forEach((old) => old.cancel());
                  setMotion(next);
                }}
              />
            </div>
          </div>
          <Slider
            label="Duration"
            unit="ms"
            min={100}
            max={3000}
            step={50}
            value={duration}
            onChange={setDuration}
          />
          <p role="status" className="text-sm text-muted">
            After half the time, {Math.round(progressAt(curve, 0.5) * 100)}% of
            the way is done.
            {high > 1.005 &&
              ` It shoots ${Math.round((high - 1) * 100)}% past the goal before it settles.`}
            {low < -0.005 &&
              ` It first moves back by ${Math.round(-low * 100)}%.`}
          </p>
        </div>
      </div>
      <div
        role="group"
        aria-label="Ready-made curves"
        className="grid grid-cols-3 gap-2 sm:grid-cols-5"
      >
        {CURVES.map(({ name, curve: ready }) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              setDraft(undefined);
              choose(ready);
              play(ready);
            }}
            className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-border p-2 text-center text-xs text-muted hover:border-border-strong hover:text-foreground"
          >
            <svg
              viewBox={`-10 0 ${WIDE + 20} ${TALL}`}
              className="h-16"
              aria-hidden="true"
            >
              <path
                d={curvePath(ready)}
                fill="none"
                className="stroke-accent"
                strokeWidth={14}
                strokeLinecap="round"
              />
            </svg>
            {name}
          </button>
        ))}
      </div>
      <TextField
        label="Paste a curve to edit it"
        value={draft ?? curve.join(", ")}
        onChange={type}
        spellCheck={false}
        error={
          draft !== undefined && !readCurve(draft)
            ? `Enter four numbers. The first and third go from 0 to 1, the others from ${-REACH} to ${1 + REACH}.`
            : undefined
        }
        hint="Four numbers, or a line of CSS with cubic-bezier()"
      />
      <CodeOutput label="CSS" code={curveCss(curve, duration)}>
        <CopyButton
          value={
            hydrated
              ? `${location.origin}${location.pathname}#${writeCurve(curve)}`
              : ""
          }
          label="Copy link"
        />
      </CodeOutput>
    </div>
  );
};

export default CubicBezierGenerator;
