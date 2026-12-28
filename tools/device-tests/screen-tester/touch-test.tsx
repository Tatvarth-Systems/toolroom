"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { Cover } from "./cover";
import { fieldsBetween, touchFields } from "./logic";

/** Fills the screen with fields that turn green when a finger crosses them. */
export const TouchTest = ({ onClose }: { onClose: () => void }) => {
  const board = useRef<HTMLDivElement>(null);
  const places = useRef(new Map<number, readonly [number, number]>());
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [touched, setTouched] = useState<ReadonlySet<number>>(new Set());
  const { columns, rows } = touchFields(size.width, size.height);
  const total = columns * rows;
  const isDone = size.width > 1 && touched.size >= total;

  useEffect(() => {
    const element = board.current;
    if (!element) return;
    // Another size means other fields, so the test starts over.
    const watcher = new ResizeObserver(() => {
      setSize({ width: element.clientWidth, height: element.clientHeight });
      setTouched(new Set());
    });
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  /** Marks the fields that a finger crossed since the last report. */
  const draw = (event: PointerEvent, isStart = false) => {
    const from = places.current.get(event.pointerId);
    if (!from && !isStart) return;
    const to = [event.clientX, event.clientY] as const;
    places.current.set(event.pointerId, to);
    const fields = fieldsBetween(from ?? to, to, size);
    setTouched((before) =>
      fields.every((field) => before.has(field))
        ? before
        : new Set([...before, ...fields]),
    );
  };
  /** Forgets a finger that left the screen. */
  const lift = (event: PointerEvent) => places.current.delete(event.pointerId);

  return (
    <Cover label="Touch test" onClose={onClose}>
      <div
        ref={board}
        data-board
        className="absolute inset-0 grid touch-none bg-white select-none"
        style={{
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          draw(event, true);
        }}
        onPointerMove={draw}
        onPointerUp={lift}
        onPointerCancel={lift}
      >
        {Array.from({ length: total }, (_, index) => (
          <div
            key={index}
            className={cn(
              "border-r border-b border-stone-300",
              touched.has(index) && "bg-emerald-500",
            )}
          />
        ))}
      </div>
      <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 rounded-lg bg-black/80 px-4 py-3 text-center text-sm text-white">
        <p role="status">
          {isDone
            ? "Every field answered. The touch screen works."
            : "Paint the whole screen, also behind this box."}
        </p>
        <Button size="sm" variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </Cover>
  );
};
