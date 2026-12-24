"use client";

import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

import { writeTime } from "./clock";
import type { Range } from "./types";

/** Shortest part that can be marked, in seconds. */
export const SHORTEST = 0.05;

/** Moves one end of a marked part and keeps it inside the file and before the other end. */
export const moveEnd = (
  range: Range,
  end: keyof Range,
  to: number,
  duration: number,
): Range =>
  end === "start"
    ? { ...range, start: Math.max(0, Math.min(to, range.end - SHORTEST)) }
    : {
        ...range,
        end: Math.min(duration, Math.max(to, range.start + SHORTEST)),
      };

/** Draws the waveform with one bar for every few pixels. */
export const Waveform = ({ peaks }: { peaks: Float32Array }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    /** Draws it at the size it has on the screen. */
    const draw = () => {
      const scale = window.devicePixelRatio || 1;
      const { clientWidth, clientHeight } = element;
      element.width = clientWidth * scale;
      element.height = clientHeight * scale;
      const context = element.getContext("2d");
      if (!context) return;
      context.scale(scale, scale);
      context.fillStyle = getComputedStyle(element).color;
      const bars = Math.max(1, Math.floor(clientWidth / 3));
      // Quiet recordings are drawn larger, so that words and pauses can still be told apart.
      const loudest = peaks.reduce((most, peak) => Math.max(most, peak), 0.05);
      for (let bar = 0; bar < bars; bar += 1) {
        const from = Math.floor((bar / bars) * peaks.length);
        const to = Math.max(
          from + 1,
          Math.floor(((bar + 1) / bars) * peaks.length),
        );
        let peak = 0;
        for (let index = from; index < to; index += 1)
          peak = Math.max(peak, peaks[index]);
        const height = Math.max(1, (peak / loudest) * clientHeight * 0.92);
        context.fillRect(bar * 3, (clientHeight - height) / 2, 2, height);
      }
    };
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    return () => observer.disconnect();
  }, [peaks]);
  return (
    <canvas ref={canvas} aria-hidden="true" className="size-full text-accent" />
  );
};

/** Shows small pictures of a video side by side, each at its place in time. */
export const FilmStrip = ({
  pictures,
}: {
  pictures: readonly ImageBitmap[];
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element || !pictures.length) return;
    /** Draws as many pictures as fit. */
    const draw = () => {
      const scale = window.devicePixelRatio || 1;
      const width = Math.round(element.clientWidth * scale);
      const height = Math.round(element.clientHeight * scale);
      element.width = width;
      element.height = height;
      const context = element.getContext("2d");
      if (!context || !width || !height) return;
      const [first] = pictures;
      // Wide pictures are cropped to squares, so that a phone shows more than two moments.
      const natural = Math.min(1, first.width / first.height) * height;
      const cells = Math.min(
        pictures.length,
        Math.max(1, Math.round(width / natural)),
      );
      const cell = width / cells;
      for (let index = 0; index < cells; index += 1) {
        const picture =
          pictures[Math.floor(((index + 0.5) / cells) * pictures.length)];
        // Fills the cell and cuts off what is too much, from the middle outwards.
        const zoom = Math.max(cell / picture.width, height / picture.height);
        const cutWidth = cell / zoom;
        const cutHeight = height / zoom;
        context.drawImage(
          picture,
          (picture.width - cutWidth) / 2,
          (picture.height - cutHeight) / 2,
          cutWidth,
          cutHeight,
          index * cell,
          0,
          cell,
          height,
        );
      }
    };
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    return () => observer.disconnect();
  }, [pictures]);
  return <canvas ref={canvas} aria-hidden="true" className="size-full" />;
};

/** A strip of time with two handles that mark a part, and a line that shows where the player is. */
export const Timeline = ({
  duration,
  range,
  now,
  isInverted = false,
  onRange,
  onSeek,
  children,
}: {
  duration: number;
  range: Range;
  /** Where the player is, in seconds. */
  now: number;
  /** Whether the marked part is taken out rather than kept. */
  isInverted?: boolean;
  onRange: (range: Range) => void;
  onSeek: (time: number) => void;
  /** What is drawn in the strip. */
  children?: ReactNode;
}) => {
  const strip = useRef<HTMLDivElement>(null);
  const dragged = useRef<keyof Range | "seek">(undefined);

  /** Reads the time under the pointer. */
  const timeAt = ({ clientX }: PointerEvent): number => {
    const box = strip.current!.getBoundingClientRect();
    const share = (clientX - box.left) / box.width;
    return Math.max(0, Math.min(1, share)) * duration;
  };
  /** Follows the pointer. */
  const follow = (event: PointerEvent) => {
    const what = dragged.current;
    if (!what) return;
    const time = timeAt(event);
    if (what === "seek") onSeek(time);
    else {
      const next = moveEnd(range, what, time, duration);
      onRange(next);
      onSeek(next[what]);
    }
  };
  /** Starts to move a handle, or the player. */
  const grab = (
    what: keyof Range | "seek",
    event: PointerEvent<HTMLElement>,
  ) => {
    if (event.button) return;
    event.stopPropagation();
    dragged.current = what;
    strip.current?.setPointerCapture(event.pointerId);
    if (what === "seek") onSeek(timeAt(event));
  };
  /** Moves a handle with the arrow keys: a tenth of a second, or a whole one with Shift. */
  const press = (end: keyof Range) => (event: KeyboardEvent) => {
    const step = event.shiftKey ? 1 : 0.1;
    const to = {
      ArrowLeft: range[end] - step,
      ArrowDown: range[end] - step,
      ArrowRight: range[end] + step,
      ArrowUp: range[end] + step,
      Home: 0,
      End: duration,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = moveEnd(range, end, to, duration);
    onRange(next);
    onSeek(next[end]);
  };

  /** Turns a time into a place on the strip. */
  const place = (time: number) =>
    `${duration ? (Math.min(time, duration) / duration) * 100 : 0}%`;
  const shade = "pointer-events-none absolute inset-y-0 bg-background/75";
  return (
    <div className="px-3">
      <div
        ref={strip}
        className="relative h-20 touch-none rounded-md border border-border bg-surface-muted select-none"
        onPointerDown={(event) => grab("seek", event)}
        onPointerMove={follow}
        onPointerUp={() => (dragged.current = undefined)}
        onPointerCancel={() => (dragged.current = undefined)}
      >
        <div className="absolute inset-0 overflow-hidden rounded-md">
          {children}
          {isInverted ? (
            <div
              className={shade}
              style={{
                left: place(range.start),
                right: `calc(100% - ${place(range.end)})`,
              }}
            />
          ) : (
            <>
              <div
                className={cn(shade, "left-0")}
                style={{ width: place(range.start) }}
              />
              <div
                className={cn(shade, "right-0")}
                style={{ left: place(range.end) }}
              />
            </>
          )}
        </div>
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground"
          style={{ left: place(now) }}
        />
        {(["start", "end"] as const).map((end) => (
          <div
            key={end}
            role="slider"
            tabIndex={0}
            aria-label={end === "start" ? "Start" : "End"}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration * 10) / 10}
            aria-valuenow={Math.round(range[end] * 10) / 10}
            aria-valuetext={writeTime(range[end], 1)}
            onPointerDown={(event) => grab(end, event)}
            onKeyDown={press(end)}
            style={{ left: place(range[end]) }}
            className={cn(
              "absolute inset-y-0 flex w-4 cursor-ew-resize items-center justify-center bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              // A wider area to touch than to see.
              "after:absolute after:-inset-x-2 after:inset-y-0",
              end === "start"
                ? "-translate-x-full rounded-l-md"
                : "rounded-r-md",
            )}
          >
            <span className="h-6 w-0.5 rounded-full bg-accent-foreground" />
          </div>
        ))}
      </div>
    </div>
  );
};
