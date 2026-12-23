"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { cn } from "@/lib/utils";

import { byteClass, hexByte, letterOf, placeText, type Range } from "./logic";

const ROW = 22;
const OVERSCAN = 6;
/** Narrower than this, a row has eight bytes. */
const WIDE = 620;

type HexGridProps = {
  /** The bytes of the part that is shown. */
  bytes: Uint8Array;
  /** Where the part begins in the file. */
  start: number;
  /** Size of the whole file. */
  size: number;
  marked: Range | null;
  /** Places in this part that a search found. */
  found: ReadonlySet<number>;
  /** Changes whenever the marked place should come into view. */
  jump: number;
  onMark: (range: Range) => void;
};

/** Shows bytes with their places and letters. Only the rows on the screen exist. */
export const HexGrid = ({
  bytes,
  start,
  size,
  marked,
  found,
  jump,
  onMark,
}: HexGridProps) => {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ top: 0, height: 440, columns: 16 });
  /** The end of the marked stretch that stays when it grows or shrinks. */
  const anchor = useRef(0);
  /** The end that moves. */
  const cursor = useRef(0);
  const dragging = useRef(false);
  const { top, height, columns } = view;
  const rows = Math.ceil(bytes.length / columns);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const observer = new ResizeObserver(() =>
      setView((before) => ({
        ...before,
        height: node.clientHeight,
        columns: node.clientWidth < WIDE ? 8 : 16,
      })),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  /** Scrolls just far enough to show a place. */
  const reveal = (place: number) => {
    const node = box.current;
    if (!node) return;
    const at = Math.floor((place - start) / columns) * ROW;
    if (at < node.scrollTop) node.scrollTop = at;
    else if (at + ROW > node.scrollTop + node.clientHeight)
      node.scrollTop = at + ROW - node.clientHeight;
  };

  const place = marked?.from;
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const inside = place !== undefined && place >= start;
    const row = inside ? Math.floor((place - start) / columns) : 0;
    node.scrollTop = Math.max(0, row * ROW - node.clientHeight / 3);
    if (inside) {
      anchor.current = place;
      cursor.current = place;
    }
    // Only a jump may move the view, not every change of what is marked.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jump, start, bytes]);

  /** Marks a byte, or everything from the last one up to it. */
  const mark = (at: number, extend: boolean) => {
    if (!extend) anchor.current = at;
    cursor.current = at;
    onMark({
      from: Math.min(anchor.current, at),
      to: Math.max(anchor.current, at),
    });
  };
  /** Finds the byte under the pointer. */
  const byteAt = (target: EventTarget): number | undefined => {
    const text = target instanceof HTMLElement ? target.dataset.at : undefined;
    return text === undefined ? undefined : Number(text);
  };
  /** Moves by the arrow keys; with Shift, the marked stretch grows. */
  const move = (event: KeyboardEvent) => {
    const page = Math.max(1, Math.floor(height / ROW) - 1) * columns;
    const step = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -columns,
      ArrowDown: columns,
      PageUp: -page,
      PageDown: page,
      Home: -((cursor.current - start) % columns),
      End: columns - 1 - ((cursor.current - start) % columns),
    }[event.key];
    if (step === undefined || event.altKey || event.ctrlKey || event.metaKey)
      return;
    event.preventDefault();
    const from = marked ? cursor.current : start;
    // A step up or down beyond the edge keeps the column and stays where it is.
    const next = marked ? from + step : start;
    const at = Math.min(size - 1, Math.max(0, next));
    mark(at, event.shiftKey && marked !== null);
    if (at >= start && at < start + bytes.length) reveal(at);
  };

  const first = Math.max(0, Math.floor(top / ROW) - OVERSCAN);
  const last = Math.min(rows, Math.ceil((top + height) / ROW) + OVERSCAN);
  /** Colors a byte that is marked or found. */
  const shade = (at: number) =>
    marked && at >= marked.from && at <= marked.to
      ? "bg-accent text-accent-foreground"
      : found.has(at) && "bg-warning-soft text-warning";

  return (
    <div
      ref={box}
      tabIndex={0}
      role="application"
      aria-label="Bytes of the file. Move with the arrow keys, and hold Shift to mark more."
      onScroll={(event) => {
        const { scrollTop } = event.currentTarget;
        setView((before) => ({ ...before, top: scrollTop }));
      }}
      onKeyDown={move}
      onPointerDown={(event) => {
        const at = byteAt(event.target);
        // With a finger, moving scrolls; marking more works with the box above.
        if (at === undefined || event.pointerType !== "mouse") return;
        dragging.current = true;
        mark(at, event.shiftKey);
      }}
      onPointerOver={(event) => {
        const at = byteAt(event.target);
        if (dragging.current && event.buttons && at !== undefined)
          mark(at, true);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onClick={(event) => {
        const at = byteAt(event.target);
        const { pointerType } = event.nativeEvent as PointerEvent;
        if (at !== undefined && pointerType !== "mouse") mark(at, false);
      }}
      className="h-110 overflow-auto rounded-lg border border-border bg-surface font-mono text-xs select-none"
    >
      <div className="relative min-w-max" style={{ height: rows * ROW }}>
        {Array.from({ length: Math.max(0, last - first) }, (_, index) => {
          const row = first + index;
          const from = row * columns;
          const line = Array.from(bytes.subarray(from, from + columns));
          return (
            <div
              key={row}
              className="absolute inset-x-0 flex items-center gap-2 px-2 whitespace-pre sm:gap-3 sm:px-3"
              style={{ top: row * ROW, height: ROW }}
            >
              <span className="text-muted">
                {placeText(start + from, size)}
              </span>
              <span className="flex">
                {Array.from({ length: columns }, (_, column) => {
                  const at = start + from + column;
                  const byte = line[column];
                  return (
                    <span
                      key={column}
                      data-at={byte === undefined ? undefined : at}
                      className={cn(
                        "cursor-pointer px-[3px] leading-[22px]",
                        column === columns / 2 && "ml-2",
                        byte !== undefined && byteClass(byte),
                        byte !== undefined && shade(at),
                      )}
                    >
                      {byte === undefined ? "  " : hexByte(byte)}
                    </span>
                  );
                })}
              </span>
              <span className="flex border-l border-border pl-2 sm:pl-3">
                {line.map((byte, column) => (
                  <span
                    key={column}
                    data-at={start + from + column}
                    className={cn(
                      "cursor-pointer leading-[22px]",
                      byteClass(byte),
                      shade(start + from + column),
                    )}
                  >
                    {letterOf(byte)}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
