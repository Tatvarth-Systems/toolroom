"use client";

import {
  useEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { cn } from "@/lib/utils";

import type { Rect } from "./cover";
import { copyCanvas } from "./photo";

type Box = Rect & { id: number };

/** Longest side of the preview; the saved picture is painted at full size. */
const PREVIEW_SIDE = 1600;

type Drag<B> = {
  startX: number;
  startY: number;
  mode: "draw" | "move" | "resize";
  /** All boxes when the drag began. Several moves may come before the page is drawn again. */
  before: readonly B[];
  /** The box being changed, as it was; a new one is made at the first move. */
  target?: B;
  /** Where the box is now, once the pointer has moved. */
  rect?: Rect;
};

/** Keeps a rectangle inside the picture without changing its size. */
export const keepInside = (
  rect: Rect,
  width: number,
  height: number,
): Rect => ({
  ...rect,
  x: Math.min(Math.max(0, rect.x), Math.max(0, width - rect.width)),
  y: Math.min(Math.max(0, rect.y), Math.max(0, height - rect.height)),
});

/** Shows a picture on which boxes can be drawn, moved and resized by mouse, touch or keyboard. */
export const BoxEditor = <B extends Box>({
  photo,
  boxes,
  selected,
  onSelect,
  onBegin,
  onChange,
  createBox,
  paint,
}: {
  photo: HTMLCanvasElement;
  boxes: readonly B[];
  selected: number | undefined;
  onSelect: (id: number | undefined) => void;
  /** Called before a change, so the page can keep the old state for Undo. */
  onBegin: () => void;
  onChange: (boxes: B[]) => void;
  createBox: (rect: Rect) => B;
  /** Paints the boxes on the preview, which is `scale` times the size of the photo. */
  paint: (
    context: CanvasRenderingContext2D,
    boxes: readonly B[],
    scale: number,
  ) => void;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag<B> | null>(null);
  const preview = useMemo(() => copyCanvas(photo, PREVIEW_SIDE), [photo]);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, preview.width, preview.height);
    context.drawImage(preview, 0, 0);
    paint(context, boxes, preview.width / photo.width);
  }, [preview, photo, boxes, paint]);

  /** Finds where in the photo the pointer is. */
  const locate = (event: PointerEvent) => {
    const area = frame.current!.getBoundingClientRect();
    return {
      x: ((event.clientX - area.left) / area.width) * photo.width,
      y: ((event.clientY - area.top) / area.height) * photo.height,
    };
  };

  /** Replaces the place and size of one box. */
  const place = (id: number, rect: Rect) =>
    onChange(boxes.map((box) => (box.id === id ? { ...box, ...rect } : box)));

  /** Starts drawing, moving or resizing. */
  const begin = (event: PointerEvent, mode: Drag<B>["mode"], box?: B) => {
    // A second finger means pinching to zoom, not drawing.
    if (event.button !== 0 || !event.isPrimary) return;
    event.stopPropagation();
    frame.current?.setPointerCapture(event.pointerId);
    const { x, y } = locate(event);
    onSelect(box?.id);
    drag.current = { startX: x, startY: y, mode, before: boxes, target: box };
  };

  /** Follows the pointer. */
  const move = (event: PointerEvent) => {
    const current = drag.current;
    if (!current) return;
    const { mode, startX, startY } = current;
    const point = locate(event);
    if (!current.rect) {
      // Only a real move counts as a change, so a plain click leaves nothing to undo.
      if (point.x === startX && point.y === startY) return;
      onBegin();
    }
    if (!current.target) {
      current.target = createBox({
        x: startX,
        y: startY,
        width: 0,
        height: 0,
      });
      current.before = [...current.before, current.target];
      onSelect(current.target.id);
    }
    const from = current.target;
    const x = Math.min(Math.max(0, point.x), photo.width);
    const y = Math.min(Math.max(0, point.y), photo.height);
    current.rect =
      mode === "move"
        ? keepInside(
            {
              x: from.x + point.x - startX,
              y: from.y + point.y - startY,
              width: from.width,
              height: from.height,
            },
            photo.width,
            photo.height,
          )
        : {
            x: Math.min(from.x, x),
            y: Math.min(from.y, y),
            width: Math.abs(x - from.x),
            height: Math.abs(y - from.y),
          };
    const { before, rect } = current;
    onChange(
      before.map((box) => (box.id === from.id ? { ...box, ...rect } : box)),
    );
  };

  /** Ends a drag, and drops a new box too small to have been meant. */
  const end = () => {
    const current = drag.current;
    drag.current = null;
    if (!current?.rect || current.mode !== "draw") return;
    const smallest = Math.max(photo.width, photo.height) / 200;
    if (current.rect.width >= smallest && current.rect.height >= smallest)
      return;
    onChange(current.before.filter(({ id }) => id !== current.target?.id));
    onSelect(undefined);
  };

  /** Moves a box with the arrow keys, resizes it with Shift and deletes it with Delete. */
  const press = (event: KeyboardEvent, box: B) => {
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      onBegin();
      onChange(boxes.filter(({ id }) => id !== box.id));
      onSelect(undefined);
      return;
    }
    const direction = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[event.key];
    if (!direction) return;
    event.preventDefault();
    if (!event.repeat) onBegin();
    const step = Math.max(photo.width, photo.height) / 100;
    const [x, y] = direction.map((part) => part * step);
    place(
      box.id,
      event.shiftKey
        ? {
            x: box.x,
            y: box.y,
            width: Math.min(photo.width - box.x, Math.max(step, box.width + x)),
            height: Math.min(
              photo.height - box.y,
              Math.max(step, box.height + y),
            ),
          }
        : keepInside(
            {
              x: box.x + x,
              y: box.y + y,
              width: box.width,
              height: box.height,
            },
            photo.width,
            photo.height,
          ),
    );
  };

  /** Turns a length in the photo into a percentage of the frame. */
  const percent = (value: number, whole: number) => `${(value / whole) * 100}%`;

  return (
    <div className="flex justify-center rounded-lg border border-border bg-surface-muted/50 p-2">
      <div
        ref={frame}
        data-testid="editor"
        onPointerDown={(event) => begin(event, "draw")}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        // One finger draws, two still zoom into the page.
        className="relative cursor-crosshair touch-pinch-zoom select-none"
      >
        <canvas
          ref={canvas}
          width={preview.width}
          height={preview.height}
          role="img"
          aria-label="Your picture"
          className="block max-h-[70vh] max-w-full"
        />
        {boxes.map((box, index) => (
          <div
            key={box.id}
            role="button"
            tabIndex={0}
            aria-label={`Area ${index + 1}. Arrow keys move it, Shift and arrow keys resize it, Delete removes it.`}
            aria-pressed={selected === box.id}
            onFocus={() => onSelect(box.id)}
            onPointerDown={(event) => begin(event, "move", box)}
            onKeyDown={(event) => press(event, box)}
            style={{
              left: percent(box.x, photo.width),
              top: percent(box.y, photo.height),
              width: percent(box.width, photo.width),
              height: percent(box.height, photo.height),
            }}
            className={cn(
              "absolute cursor-move outline-2 outline-dashed",
              selected === box.id ? "outline-accent" : "outline-transparent",
            )}
          >
            {selected === box.id && (
              <span
                data-testid="resize"
                onPointerDown={(event) => begin(event, "resize", box)}
                className="absolute -right-3 -bottom-3 flex size-6 cursor-nwse-resize items-center justify-center"
              >
                <span className="size-3.5 rounded-full border-2 border-white bg-accent shadow" />
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
