"use client";

import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";
import { CHECKERBOARD } from "@/tools/design/_kit/css";

import { dragSides, moveRect, type Side } from "./crop-rect";
import type { Rect, Size } from "./size-plan";

const HANDLES: { sides: Side[]; label: string; className: string }[] = [
  {
    sides: ["left", "top"],
    label: "Top left corner",
    className: "-top-4 -left-4 cursor-nwse-resize",
  },
  {
    sides: ["right", "top"],
    label: "Top right corner",
    className: "-top-4 -right-4 cursor-nesw-resize",
  },
  {
    sides: ["right", "bottom"],
    label: "Bottom right corner",
    className: "-right-4 -bottom-4 cursor-nwse-resize",
  },
  {
    sides: ["left", "bottom"],
    label: "Bottom left corner",
    className: "-bottom-4 -left-4 cursor-nesw-resize",
  },
  {
    sides: ["top"],
    label: "Top side",
    className: "-top-4 left-1/2 -translate-x-1/2 cursor-ns-resize",
  },
  {
    sides: ["right"],
    label: "Right side",
    className: "top-1/2 -right-4 -translate-y-1/2 cursor-ew-resize",
  },
  {
    sides: ["bottom"],
    label: "Bottom side",
    className: "-bottom-4 left-1/2 -translate-x-1/2 cursor-ns-resize",
  },
  {
    sides: ["left"],
    label: "Left side",
    className: "top-1/2 -left-4 -translate-y-1/2 cursor-ew-resize",
  },
];

/** Tells which way an arrow key points. */
const readArrow = (key: string): [number, number] | undefined =>
  (
    ({
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }) as Record<string, [number, number]>
  )[key];

/** Shows a picture on which an area is marked by mouse, touch or keyboard. Everything is measured in pixels of the real picture. */
export const PictureCropper = ({
  picture,
  media,
  size,
  rect,
  ratio,
  onChange,
  children,
}: {
  /** A version for the screen. */
  picture?: ImageBitmap;
  /** Shown instead of a picture, such as a playing video. It has to fill its parent. */
  media?: ReactNode;
  /** The real size. */
  size: Size;
  rect: Rect;
  /** Width divided by height, when the shape is fixed. */
  ratio?: number;
  onChange: (rect: Rect) => void;
  /** Drawn on top of the marked area, such as guides. */
  children?: ReactNode;
}) => {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    from: Rect;
    sides: readonly Side[];
  } | null>(null);

  useEffect(() => {
    const target = canvas.current;
    if (!target || !picture) return;
    target.width = picture.width;
    target.height = picture.height;
    target.getContext("2d")?.drawImage(picture, 0, 0);
  }, [picture]);

  /** Starts to move the area, or some of its sides. */
  const begin = (event: PointerEvent, sides: readonly Side[]) => {
    // A second finger means pinching to zoom.
    if (event.button !== 0 || !event.isPrimary) return;
    event.stopPropagation();
    frame.current?.setPointerCapture(event.pointerId);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      from: rect,
      sides,
    };
  };

  /** Follows the pointer. */
  const follow = (event: PointerEvent) => {
    if (!drag.current || !frame.current) return;
    const { x, y, from, sides } = drag.current;
    const scale = size.width / frame.current.clientWidth;
    const [across, down] = [
      (event.clientX - x) * scale,
      (event.clientY - y) * scale,
    ];
    onChange(
      sides.length
        ? dragSides(from, sides, across, down, size, ratio)
        : moveRect(from, across, down, size),
    );
  };

  /** Ends the drag. */
  const end = () => {
    drag.current = null;
  };

  /** Moves the area or a side by one pixel, or by ten with Shift. */
  const press = (event: KeyboardEvent, sides: readonly Side[]) => {
    const way = readArrow(event.key);
    if (!way) return;
    event.preventDefault();
    event.stopPropagation();
    const step = event.shiftKey ? 10 : 1;
    const [across, down] = [way[0] * step, way[1] * step];
    onChange(
      sides.length
        ? dragSides(rect, sides, across, down, size, ratio)
        : moveRect(rect, across, down, size),
    );
  };

  return (
    <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-5">
      <div
        ref={frame}
        onPointerMove={follow}
        onPointerUp={end}
        onPointerCancel={end}
        className="relative touch-pinch-zoom select-none"
        style={{
          aspectRatio: `${size.width} / ${size.height}`,
          width: `min(100%, calc(60vh * ${size.width / size.height}))`,
        }}
      >
        {media ?? (
          <canvas
            ref={canvas}
            className="block size-full"
            style={{ background: CHECKERBOARD }}
          />
        )}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute shadow-[0_0_0_9999px_rgb(0_0_0/0.5)]"
            style={toStyle(rect, size)}
          />
        </div>
        <div
          role="group"
          tabIndex={0}
          aria-label="Marked area. Arrow keys move it by one pixel, with Shift by ten."
          onPointerDown={(event) => begin(event, [])}
          onKeyDown={(event) => press(event, [])}
          className="absolute cursor-move touch-none outline-2 outline-white"
          style={toStyle(rect, size)}
        >
          {children ?? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent_33.2%,rgb(255_255_255/0.5)_33.2%,rgb(255_255_255/0.5)_33.5%,transparent_33.5%,transparent_66.5%,rgb(255_255_255/0.5)_66.5%,rgb(255_255_255/0.5)_66.8%,transparent_66.8%),linear-gradient(to_bottom,transparent_33.2%,rgb(255_255_255/0.5)_33.2%,rgb(255_255_255/0.5)_33.5%,transparent_33.5%,transparent_66.5%,rgb(255_255_255/0.5)_66.5%,rgb(255_255_255/0.5)_66.8%,transparent_66.8%)]"
            />
          )}
          {HANDLES.map(({ sides, label, className }) => (
            <button
              key={label}
              type="button"
              aria-label={`${label}. Arrow keys move it.`}
              onPointerDown={(event) => begin(event, sides)}
              onKeyDown={(event) => press(event, sides)}
              className={cn(
                "absolute z-10 flex size-8 touch-none items-center justify-center rounded-full",
                className,
              )}
            >
              <span className="size-3.5 rounded-full border-2 border-white bg-accent shadow" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/** Turns an area into CSS. */
const toStyle = (rect: Rect, size: Size) => ({
  left: `${(rect.x / size.width) * 100}%`,
  top: `${(rect.y / size.height) * 100}%`,
  width: `${(rect.width / size.width) * 100}%`,
  height: `${(rect.height / size.height) * 100}%`,
});
