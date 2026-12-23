"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PointerEvent,
} from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";

import { runJob } from "./run-job";

/** Unpacks a picture and frees it again when another takes its place. */
const useBitmap = (
  blob: Blob | undefined,
  page?: number,
): ImageBitmap | undefined => {
  const [bitmap, setBitmap] = useState<ImageBitmap>();
  useEffect(() => {
    if (!blob) return;
    let opened: ImageBitmap | undefined;
    let isGone = false;
    createImageBitmap(blob)
      // The worker can also read HEIC and TIFF.
      .catch(() => runJob("open", { file: blob, page }))
      .then((made) => {
        opened = made;
        if (isGone) made.close();
        else setBitmap(made);
      })
      .catch(() => undefined);
    return () => {
      isGone = true;
      // The canvas may still show it in this frame.
      setTimeout(() => opened?.close(), 1000);
    };
  }, [blob, page]);
  return bitmap;
};

type Zoom = "fit" | "real";

/** Draws gray squares behind a picture, which show where it is see-through. */
const paintSquares = (
  context: CanvasRenderingContext2D,
  area: readonly [x: number, y: number, width: number, height: number],
  side: number,
) => {
  const tile = document.createElement("canvas");
  tile.width = side * 2;
  tile.height = side * 2;
  const brush = tile.getContext("2d");
  if (!brush) return;
  brush.fillStyle = "#ffffff";
  brush.fillRect(0, 0, side * 2, side * 2);
  brush.fillStyle = "#d4d4d8";
  brush.fillRect(0, 0, side, side);
  brush.fillRect(side, side, side, side);
  context.fillStyle = context.createPattern(tile, "repeat") ?? "#ffffff";
  context.fillRect(...area);
};

/** Shows a picture before and after on top of each other, with a line to drag between them. */
export const CompareView = ({
  before,
  page,
  after,
}: {
  before: Blob;
  /** Page of a TIFF, counted from 0. */
  page?: number;
  /** Keep the same object while nothing changes. */
  after?: Blob;
}) => {
  const first = useBitmap(before, page);
  const second = useBitmap(after);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [split, setSplit] = useState(50);
  const [zoom, setZoom] = useState<Zoom>("fit");
  const [center, setCenter] = useState({ x: 0.5, y: 0.5 });
  const drag = useRef<{ x: number; y: number; from: typeof center } | null>(
    null,
  );

  /** Draws both pictures at the size of the box. */
  const draw = useEffectEvent(() => {
    const [target, frame] = [canvas.current, box.current];
    if (!target || !frame || !first?.width) return;
    const dots = window.devicePixelRatio || 1;
    const width = frame.clientWidth;
    const height = Math.round(
      Math.min(
        window.innerHeight * 0.6,
        Math.max(200, (width * first.height) / first.width),
      ),
    );
    target.style.height = `${height}px`;
    target.width = Math.round(width * dots);
    target.height = Math.round(height * dots);
    const context = target.getContext("2d");
    if (!context) return;
    const fitting = Math.min(
      target.width / first.width,
      target.height / first.height,
    );
    const scale = zoom === "real" ? Math.max(1, fitting) : fitting;
    const [w, h] = [first.width * scale, first.height * scale];
    /** Places the picture so that no more empty space shows than needed. */
    const place = (size: number, room: number, at: number) =>
      size <= room
        ? (room - size) / 2
        : Math.min(0, Math.max(room - size, room / 2 - size * at));
    const x = place(w, target.width, center.x);
    const y = place(h, target.height, center.y);
    const line = second ? (target.width * split) / 100 : target.width;
    paintSquares(context, [x, y, w, h], Math.round(8 * dots));
    context.imageSmoothingQuality = "high";
    context.imageSmoothingEnabled = scale < 2;
    [
      { picture: first, from: 0, to: line },
      { picture: second, from: line, to: target.width },
    ].forEach(({ picture, from, to }) => {
      // A picture that was closed has no size left.
      if (!picture?.width) return;
      context.save();
      context.beginPath();
      context.rect(from, 0, to - from, target.height);
      context.clip();
      context.drawImage(picture, x, y, w, h);
      context.restore();
    });
  });

  useEffect(() => draw(), [first, second, split, zoom, center]);
  useEffect(() => {
    const watcher = new ResizeObserver(() => draw());
    if (box.current) watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  /** Moves the enlarged picture with the pointer. */
  const follow = (event: PointerEvent) => {
    if (!drag.current || !first) return;
    const dots = window.devicePixelRatio || 1;
    const { x, y, from } = drag.current;
    /** Keeps the center inside of the picture. */
    const limit = (value: number) => Math.min(1, Math.max(0, value));
    setCenter({
      x: limit(from.x - ((event.clientX - x) * dots) / first.width),
      y: limit(from.y - ((event.clientY - y) * dots) / first.height),
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <SegmentedControl
          label="Zoom"
          value={zoom}
          onChange={setZoom}
          options={[
            { value: "fit", label: "Whole picture" },
            { value: "real", label: "Real pixels" },
          ]}
        />
        {zoom === "real" && (
          <span className="text-muted">Drag the picture to look around.</span>
        )}
      </div>
      <div
        ref={box}
        className="relative min-h-50 overflow-hidden rounded-lg border border-border bg-surface-muted"
      >
        <canvas
          ref={canvas}
          role="img"
          aria-label="The picture before on the left and after on the right"
          className={
            zoom === "real"
              ? "block w-full cursor-grab touch-none active:cursor-grabbing"
              : "block w-full"
          }
          onPointerDown={(event) => {
            if (zoom !== "real") return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = {
              x: event.clientX,
              y: event.clientY,
              from: center,
            };
          }}
          onPointerMove={follow}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        />
        {second && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_4px_rgb(0_0_0/0.6)]"
              style={{ left: `${split}%` }}
            />
            {["Before", "After"].map((label, index) => (
              <span
                key={label}
                aria-hidden="true"
                className={`pointer-events-none absolute top-2 rounded bg-black/60 px-2 py-0.5 text-xs font-medium text-white ${index ? "right-2" : "left-2"}`}
              >
                {label}
              </span>
            ))}
          </>
        )}
      </div>
      {second && (
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          aria-label="Line between before and after"
          onChange={(event) => setSplit(Number(event.target.value))}
          className="h-6 w-full cursor-pointer accent-accent"
        />
      )}
    </div>
  );
};
