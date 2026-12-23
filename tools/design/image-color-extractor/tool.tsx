"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { ResultEmpty } from "@/components/tool/calculator";
import { CopyButton } from "@/components/ui/copy-button";
import { copyCanvas } from "@/tools/security/_kit/photo";

import { ColorExport } from "../_kit/color-export";
import { PictureInput } from "../_kit/picture-input";
import { Slider } from "../_kit/slider";
import { usePicture } from "../_kit/use-picture";
import { extractColors } from "./logic";

/** Longest side of the copy that is measured. More pixels take longer and give the same colors. */
const MEASURED_SIDE = 240;
/** Longest side of the copy on screen. */
const SHOWN_SIDE = 1200;

type Point = { x: number; y: number };

/** Returns the color of one pixel as HEX, or "clear" when it is fully see-through. */
const colorAt = (canvas: HTMLCanvasElement, { x, y }: Point): string => {
  const pixel = canvas.getContext("2d")!.getImageData(x, y, 1, 1).data;
  if (!pixel[3]) return "clear";
  return `#${[...pixel.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

/** The picture, where a click or the arrow keys pick the color of a single spot. */
const PickArea = ({ source }: { source: HTMLCanvasElement }) => {
  const view = useRef<HTMLCanvasElement>(null);
  const shown = useMemo(() => copyCanvas(source, SHOWN_SIDE), [source]);
  const [point, setPoint] = useState<Point>();
  // Read from the picture itself: the smaller copy on screen has blended pixels.
  const spot = point && colorAt(source, point);
  const picked = spot === "clear" ? undefined : spot;

  useEffect(() => {
    view.current?.getContext("2d")?.drawImage(shown, 0, 0);
  }, [shown]);

  /** Chooses a spot, keeping it inside the picture. */
  const choose = (x: number, y: number) =>
    setPoint({
      x: Math.min(source.width - 1, Math.max(0, Math.floor(x))),
      y: Math.min(source.height - 1, Math.max(0, Math.floor(y))),
    });

  /** Picks the spot under the pointer, also while it is dragged. */
  const pick = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.type === "pointermove" && !event.buttons) return;
    const box = event.currentTarget.getBoundingClientRect();
    choose(
      ((event.clientX - box.left) / box.width) * source.width,
      ((event.clientY - box.top) / box.height) * source.height,
    );
  };

  /** Moves the spot with the arrow keys, ten pixels at a time with Shift. */
  const move = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 10 : 1;
    const shift = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[event.key];
    if (!shift) return;
    event.preventDefault();
    const from = point ?? { x: source.width / 2, y: source.height / 2 };
    choose(from.x + shift[0], from.y + shift[1]);
  };

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-card border border-border-strong bg-checker">
        <canvas
          ref={view}
          width={shown.width}
          height={shown.height}
          role="application"
          tabIndex={0}
          aria-label="Picture. Click a spot or use the arrow keys to pick its color."
          onPointerDown={pick}
          onPointerMove={pick}
          onKeyDown={move}
          className="block h-auto w-full cursor-crosshair"
        />
        {point && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-6 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_#000]"
            style={{
              left: `${((point.x + 0.5) / source.width) * 100}%`,
              top: `${((point.y + 0.5) / source.height) * 100}%`,
              backgroundColor: picked,
            }}
          />
        )}
      </div>
      <div role="status" className="flex min-h-9 items-center gap-3 text-sm">
        {picked ? (
          <>
            <span
              className="size-8 rounded-md border border-border"
              style={{ backgroundColor: picked }}
            />
            <span className="font-mono">{picked}</span>
            <CopyButton value={picked} />
          </>
        ) : (
          <span className="text-muted">
            {spot
              ? "This spot is see-through, so it has no color."
              : "Click anywhere in the picture to pick an exact color."}
          </span>
        )}
      </div>
    </div>
  );
};

/** Finds the main colors of a picture and lets the visitor pick single ones. */
const ImageColorExtractor = () => {
  const picture = usePicture();
  const [count, setCount] = useState(6);
  const { photo } = picture;
  const pixels = useMemo(() => {
    if (!photo) return undefined;
    const small = copyCanvas(photo.canvas, MEASURED_SIDE);
    return small.getContext("2d")!.getImageData(0, 0, small.width, small.height)
      .data;
  }, [photo]);
  const colors = useMemo(
    () => (pixels ? extractColors(pixels, count) : []),
    [pixels, count],
  );

  return (
    <div className="space-y-6">
      <PictureInput picture={picture} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        {photo ? (
          <PickArea
            key={`${photo.name} ${photo.canvas.width}x${photo.canvas.height}`}
            source={photo.canvas}
          />
        ) : (
          <div className="aspect-3/2 rounded-card bg-surface-muted" />
        )}
        <div className="space-y-4">
          <Slider
            label="Number of colors"
            min={2}
            max={12}
            value={count}
            onChange={setCount}
          />
          {photo && !colors.length && (
            <ResultEmpty>This picture is fully see-through</ResultEmpty>
          )}
          <ul className="space-y-1">
            {colors.map(({ hex, share }) => (
              <li key={hex} className="flex items-center gap-3 text-sm">
                <span
                  className="h-9 w-14 shrink-0 rounded-md border border-border"
                  style={{ backgroundColor: hex }}
                />
                <span className="font-mono">{hex}</span>
                <span className="ml-auto text-muted tabular-nums">
                  {share < 0.01 ? "under 1%" : `${Math.round(share * 100)}%`}
                </span>
                <CopyButton value={hex} variant="ghost" />
              </li>
            ))}
          </ul>
        </div>
      </div>
      {colors.length > 0 && (
        <ColorExport
          family="image"
          colors={colors.map(({ hex }, index) => ({
            name: String(index + 1),
            hex,
          }))}
        />
      )}
    </div>
  );
};

export default ImageColorExtractor;
