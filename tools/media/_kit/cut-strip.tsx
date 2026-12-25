"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

import type { Range } from "./types";

/** Shows the whole recording as a strip with a line at every cut. A click moves the player; the slider below does the same by keyboard. */
export const CutStrip = ({
  duration,
  parts,
  now,
  onSeek,
  children,
}: {
  duration: number;
  parts: readonly Range[];
  now: number;
  onSeek: (time: number) => void;
  /** What is drawn in the strip. */
  children?: ReactNode;
}) => {
  const strip = useRef<HTMLDivElement>(null);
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
      {children}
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
