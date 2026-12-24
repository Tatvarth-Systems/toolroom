"use client";

import { useMemo, useRef, type PointerEvent } from "react";

import { FilmStrip } from "../_kit/timeline";
import type { Range } from "../_kit/types";
import { useAutoJob } from "../_kit/use-auto-job";

/** Pictures in the strip. */
const SHOTS = 12;

/** Shows the whole video as a strip with a line at every cut. A click moves the player; the slider below does the same by keyboard. */
export const CutStrip = ({
  file,
  duration,
  parts,
  now,
  onSeek,
}: {
  file: File;
  duration: number;
  parts: readonly Range[];
  now: number;
  onSeek: (time: number) => void;
}) => {
  const strip = useRef<HTMLDivElement>(null);
  const shots = useAutoJob(
    "thumbnails",
    useMemo(() => ({ file, count: SHOTS, height: 80 }), [file]),
  );
  /** Turns a time into a place on the strip. */
  const place = (time: number) =>
    `${duration ? (Math.min(time, duration) / duration) * 100 : 0}%`;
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
      className="relative h-20 cursor-pointer touch-none overflow-hidden rounded-md border border-border bg-surface-muted select-none"
      onPointerDown={jump}
      onPointerMove={jump}
    >
      {shots.output && <FilmStrip pictures={shots.output} />}
      {parts.slice(1).map(({ start }) => (
        <div
          key={start}
          className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-accent ring-1 ring-background"
          style={{ left: place(start) }}
        />
      ))}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground"
        style={{ left: place(now) }}
      />
    </div>
  );
};
