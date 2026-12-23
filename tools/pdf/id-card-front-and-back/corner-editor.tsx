"use client";

import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import type { Corners, Point } from "./warp";

const NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];

/** Longest side of the drawing in pixels. */
const SIDE = 1200;

/** Step of the arrow keys, as a share of the picture. */
const STEP = 0.004;

/** Keeps a corner on the picture. */
const keepOn = ({ x, y }: Point): Point => ({
  x: Math.min(1, Math.max(0, x)),
  y: Math.min(1, Math.max(0, y)),
});

/** Shows a photo with four corners to put on the corners of a card. */
export const CornerEditor = ({
  canvas,
  corners,
  onChange,
}: {
  canvas: HTMLCanvasElement;
  corners: Corners;
  onChange: (corners: Corners) => void;
}) => {
  const frame = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLCanvasElement>(null);
  const held = useRef<number | null>(null);

  useEffect(() => {
    const target = picture.current;
    if (!target) return;
    const scale = Math.min(1, SIDE / Math.max(canvas.width, canvas.height));
    target.width = Math.round(canvas.width * scale);
    target.height = Math.round(canvas.height * scale);
    const pen = target.getContext("2d");
    if (!pen) return;
    pen.imageSmoothingQuality = "high";
    pen.drawImage(canvas, 0, 0, target.width, target.height);
  }, [canvas]);

  /** Puts one corner somewhere else. */
  const place = (index: number, point: Point) =>
    onChange(
      corners.map((corner, at) =>
        at === index ? keepOn(point) : corner,
      ) as unknown as Corners,
    );

  /** Lets the held corner follow the pointer. */
  const follow = ({ clientX, clientY }: PointerEvent) => {
    if (held.current === null || !frame.current) return;
    const area = frame.current.getBoundingClientRect();
    place(held.current, {
      x: (clientX - area.left) / area.width,
      y: (clientY - area.top) / area.height,
    });
  };

  /** Lets go. */
  const release = () => {
    held.current = null;
  };

  /** Moves a corner with the arrow keys. */
  const press = (event: KeyboardEvent, index: number) => {
    const step = event.shiftKey ? STEP * 5 : STEP;
    const way = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[event.key];
    if (!way) return;
    event.preventDefault();
    const { x, y } = corners[index];
    place(index, { x: x + way[0], y: y + way[1] });
  };

  const outline = corners.map(({ x, y }) => `${x * 100},${y * 100}`).join(" ");
  return (
    <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-3">
      <div
        ref={frame}
        onPointerMove={follow}
        onPointerUp={release}
        onPointerCancel={release}
        className="relative touch-pinch-zoom select-none"
      >
        <canvas
          ref={picture}
          role="img"
          aria-label="Your photo"
          className="block max-h-96 max-w-full"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <path
            d={`M0,0H100V100H0Z M${outline.replaceAll(" ", " L")}Z`}
            fillRule="evenodd"
            className="fill-black/45"
          />
          <polygon
            points={outline}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-accent stroke-2"
          />
        </svg>
        {corners.map(({ x, y }, index) => (
          <button
            key={NAMES[index]}
            type="button"
            aria-label={`${NAMES[index]} corner of the card. Arrow keys move it.`}
            onPointerDown={(event) => {
              if (event.button !== 0 || !event.isPrimary) return;
              held.current = index;
              frame.current?.setPointerCapture(event.pointerId);
            }}
            onKeyDown={(event) => press(event, index)}
            className="absolute flex size-8 -translate-1/2 cursor-move touch-none items-center justify-center rounded-full"
            style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
          >
            <span className="size-4 rounded-full border-2 border-white bg-accent shadow" />
          </button>
        ))}
      </div>
    </div>
  );
};
