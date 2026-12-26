"use client";

import { useMemo, useRef, type PointerEvent } from "react";

import { Waveform } from "../_kit/timeline";
import type { Range } from "../_kit/types";

/** Shows a recording with everything shaded that goes. A click moves the player; the slider below does the same by keyboard. */
export const PauseStrip = ({
  peaks,
  duration,
  kept,
  now,
  onSeek,
}: {
  peaks: Float32Array;
  duration: number;
  kept: readonly Range[];
  now: number;
  onSeek: (time: number) => void;
}) => {
  const strip = useRef<HTMLDivElement>(null);
  /** Turns a time into a place on the strip. */
  const place = (time: number) => (Math.min(time, duration) / duration) * 100;
  /** What goes is everything between the parts that stay. */
  const gaps = useMemo(() => {
    const starts = [0, ...kept.map(({ end }) => end)];
    const ends = [...kept.map(({ start }) => start), duration];
    return starts
      .map((start, index) => ({ start, end: ends[index] }))
      .filter(({ start, end }) => end > start);
  }, [kept, duration]);
  /** Jumps to the place under the pointer. */
  const jump = ({ clientX, buttons }: PointerEvent) => {
    if (!buttons) return;
    const box = strip.current!.getBoundingClientRect();
    const share = (clientX - box.left) / box.width;
    onSeek(Math.max(0, Math.min(1, share)) * duration);
  };
  return (
    <div
      ref={strip}
      aria-hidden="true"
      className="relative h-24 cursor-pointer touch-none overflow-hidden rounded-md border border-border bg-surface-muted select-none"
      onPointerDown={jump}
      onPointerMove={jump}
    >
      <Waveform peaks={peaks} />
      <svg
        viewBox="0 0 100 1"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full fill-danger/35"
      >
        {gaps.map(({ start, end }) => (
          <rect
            key={start}
            x={place(start)}
            y={0}
            width={place(end) - place(start)}
            height={1}
          />
        ))}
      </svg>
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground"
        style={{ left: `${place(now)}%` }}
      />
    </div>
  );
};
