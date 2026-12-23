"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

import { moveEdges, moveView, spanView, type Edge } from "./crop-box";
import { PagePicture } from "./page-picture";
import type { View } from "./placement";
import type { ViewerDocument } from "./viewer";

/** Handles around the area, with the edges that each one moves. */
const HANDLES: { edges: Edge[]; label: string; className: string }[] = [
  {
    edges: ["top", "left"],
    label: "Top left corner",
    className: "-top-3 -left-3 cursor-nwse-resize",
  },
  {
    edges: ["top", "right"],
    label: "Top right corner",
    className: "-top-3 -right-3 cursor-nesw-resize",
  },
  {
    edges: ["bottom", "right"],
    label: "Bottom right corner",
    className: "-right-3 -bottom-3 cursor-nwse-resize",
  },
  {
    edges: ["bottom", "left"],
    label: "Bottom left corner",
    className: "-bottom-3 -left-3 cursor-nesw-resize",
  },
];

/** Step of the arrow keys, as a share of the page. */
const STEP = 0.005;

/** Tells how far an arrow key moves something. */
const readArrow = ({ key, shiftKey }: KeyboardEvent) => {
  const step = shiftKey ? STEP * 5 : STEP;
  return {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  }[key];
};

type Drag = {
  start: readonly [number, number];
  from: View;
  /** Edges that follow the pointer; undefined draws a new area, an empty list moves the whole. */
  edges?: readonly Edge[];
};

/** Shows a page on which one area is marked by mouse, touch or keyboard. */
export const CropEditor = ({
  document,
  page,
  view,
  onChange,
}: {
  document: ViewerDocument;
  page: number;
  view: View;
  onChange: (view: View) => void;
}) => {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);

  /** Finds where on the page the pointer is, as shares of its size. */
  const locate = ({ clientX, clientY }: PointerEvent) => {
    const area = frame.current!.getBoundingClientRect();
    return [
      (clientX - area.left) / area.width,
      (clientY - area.top) / area.height,
    ] as const;
  };

  /** Starts a drag. */
  const begin = (event: PointerEvent, edges?: readonly Edge[]) => {
    // A second finger means pinching to zoom.
    if (event.button !== 0 || !event.isPrimary) return;
    event.stopPropagation();
    frame.current?.setPointerCapture(event.pointerId);
    drag.current = { start: locate(event), from: view, edges };
  };

  /** Follows the pointer. */
  const follow = (event: PointerEvent) => {
    if (!drag.current) return;
    const { start, from, edges } = drag.current;
    const at = locate(event);
    const [across, down] = [at[0] - start[0], at[1] - start[1]];
    if (!edges) {
      const drawn = spanView(start, at);
      if (drawn) onChange(drawn);
    } else
      onChange(
        edges.length
          ? moveEdges(from, edges, across, down)
          : moveView(from, across, down),
      );
  };

  /** Ends a drag. */
  const end = () => {
    drag.current = null;
  };

  /** Moves edges, or the whole area, with the arrow keys. */
  const press = (event: KeyboardEvent, edges?: readonly Edge[]) => {
    const way = readArrow(event);
    if (!way) return;
    event.preventDefault();
    event.stopPropagation();
    onChange(
      edges
        ? moveEdges(view, edges, way[0], way[1])
        : moveView(view, way[0], way[1]),
    );
  };

  return (
    <PagePicture
      document={document}
      page={page}
      label={`Page ${page + 1}`}
      className="max-h-[65vh]"
    >
      <div
        ref={frame}
        data-testid="crop"
        onPointerDown={(event) => begin(event)}
        onPointerMove={follow}
        onPointerUp={end}
        onPointerCancel={end}
        className="absolute inset-0 cursor-crosshair touch-pinch-zoom select-none"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute shadow-[0_0_0_9999px_rgb(0_0_0/0.45)]"
            style={toStyle(view)}
          />
        </div>
        <div
          role="group"
          tabIndex={0}
          aria-label="Marked area. Arrow keys move it, with Shift in larger steps."
          onPointerDown={(event) => begin(event, [])}
          onKeyDown={(event) => press(event)}
          className="absolute cursor-move outline-2 outline-accent"
          style={toStyle(view)}
        >
          {HANDLES.map(({ edges, label, className }) => (
            <button
              key={label}
              type="button"
              aria-label={`${label}. Arrow keys move it.`}
              onPointerDown={(event) => begin(event, edges)}
              onKeyDown={(event) => press(event, edges)}
              className={cn(
                "absolute z-10 flex size-6 items-center justify-center rounded-full",
                className,
              )}
            >
              <span className="size-3.5 rounded-full border-2 border-white bg-accent shadow" />
            </button>
          ))}
        </div>
      </div>
    </PagePicture>
  );
};

/** Turns an area into CSS. */
const toStyle = ({ left, top, right, bottom }: View) => ({
  left: `${left * 100}%`,
  top: `${top * 100}%`,
  width: `${(right - left) * 100}%`,
  height: `${(bottom - top) * 100}%`,
});
