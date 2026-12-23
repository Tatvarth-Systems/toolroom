"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Download, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { cn } from "@/lib/utils";
import { copyCanvas, savePhoto } from "@/tools/security/_kit/photo";

import { CodeOutput } from "../_kit/code-output";
import { PictureInput } from "../_kit/picture-input";
import { Slider } from "../_kit/slider";
import { usePicture } from "../_kit/use-picture";
import {
  addCorner,
  clipInPixels,
  clipValue,
  MAX_CORNERS,
  MIN_CORNERS,
  SHAPES,
  snap,
  type Clip,
  type Corner,
} from "./logic";

const KINDS = [
  { value: "polygon", label: "Corners" },
  { value: "circle", label: "Circle" },
  { value: "ellipse", label: "Ellipse" },
] as const satisfies readonly { value: Clip["kind"]; label: string }[];

const SHOWN_SIDE = 1200;

/** Returns a new, transparent picture that holds only what lies inside the shape. */
const cutOut = (source: HTMLCanvasElement, clip: Clip): HTMLCanvasElement => {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext("2d")!;
  const shape = clipInPixels(clip, source.width, source.height);
  context.beginPath();
  if (shape.kind === "polygon") {
    shape.corners.forEach(({ x, y }) => context.lineTo(x, y));
    context.closePath();
  } else
    context.ellipse(
      shape.x,
      shape.y,
      shape.across,
      shape.down,
      0,
      0,
      2 * Math.PI,
    );
  context.clip();
  context.drawImage(source, 0, 0);
  return canvas;
};

/** Shows a picture, faint as a whole and clear inside the shape. */
const ClippedPicture = ({
  source,
  clipPath,
}: {
  source: HTMLCanvasElement;
  clipPath: string;
}) => {
  const faint = useRef<HTMLCanvasElement>(null);
  const clear = useRef<HTMLCanvasElement>(null);
  const shown = useMemo(() => copyCanvas(source, SHOWN_SIDE), [source]);

  useEffect(() => {
    for (const view of [faint, clear])
      view.current?.getContext("2d")?.drawImage(shown, 0, 0);
  }, [shown]);

  const size = { width: shown.width, height: shown.height };
  return (
    <>
      <canvas
        ref={faint}
        {...size}
        aria-hidden="true"
        className="block h-auto w-full opacity-15"
      />
      <canvas
        ref={clear}
        {...size}
        role="img"
        aria-label="Picture cut to the shape"
        className="absolute inset-0 size-full"
        style={{ clipPath }}
      />
    </>
  );
};

/** Cuts a picture or a box into a shape with corners that can be dragged. */
const ClipPathGenerator = () => {
  const picture = usePicture();
  const [kind, setKind] = useState<Clip["kind"]>("polygon");
  const [corners, setCorners] = useState<readonly Corner[]>(
    SHAPES.find(({ name }) => name === "Hexagon")!.corners,
  );
  const [round, setRound] = useState({
    x: 50,
    y: 50,
    radius: 45,
    across: 48,
    down: 40,
  });
  const [active, setActive] = useState(0);
  const [raster, setRaster] = useState(false);
  const [failed, setFailed] = useState(false);
  const area = useRef<HTMLDivElement>(null);

  const selected = Math.min(active, corners.length - 1);
  const clip: Clip =
    kind === "polygon" ? { kind, corners } : { kind, ...round };
  const value = clipValue(clip);
  const step = raster ? 5 : 1;

  /** Puts a corner, or the center of a round shape, somewhere else. */
  const moveTo = (index: number, x: number, y: number) => {
    const next = { x: snap(x, step), y: snap(y, step) };
    if (kind === "polygon")
      setCorners(corners.map((old, i) => (i === index ? next : old)));
    else setRound({ ...round, ...next });
  };

  /** Follows the pointer while a handle is held down. */
  const drag = (event: PointerEvent, index: number) => {
    const box = area.current?.getBoundingClientRect();
    if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    moveTo(
      index,
      ((event.clientX - box.left) / box.width) * 100,
      ((event.clientY - box.top) / box.height) * 100,
    );
  };

  const handles = kind === "polygon" ? corners : [{ x: round.x, y: round.y }];

  /** Moves a handle with the arrow keys. */
  const nudge = (event: KeyboardEvent, index: number) => {
    const shift = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[event.key];
    if (!shift) return;
    event.preventDefault();
    const { x, y } = handles[index];
    moveTo(index, x + shift[0], y + shift[1]);
  };

  /** Saves the cut picture at full size. */
  const save = async () => {
    if (!picture.photo) return;
    try {
      downloadBlob(
        await savePhoto(cutOut(picture.photo.canvas, clip), "png"),
        "cut-out.png",
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-border-strong bg-surface-muted p-6 sm:p-8">
        <div ref={area} className="relative mx-auto max-w-lg">
          {picture.photo ? (
            <ClippedPicture source={picture.photo.canvas} clipPath={value} />
          ) : (
            <div className="aspect-3/2" />
          )}
          {handles.map(({ x, y }, index) => (
            <button
              key={index}
              type="button"
              aria-label={`${kind === "polygon" ? `Corner ${index + 1}` : "Center"}, at ${x}% and ${y}%. Drag it or use the arrow keys.`}
              aria-pressed={index === selected}
              className={cn(
                "absolute size-6 -translate-1/2 cursor-grab touch-none rounded-full border-2 border-white bg-stone-900 shadow-md active:cursor-grabbing",
                kind === "polygon" && index === selected && "bg-accent",
              )}
              style={{ left: `${x}%`, top: `${y}%` }}
              onFocus={() => setActive(index)}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                setActive(index);
              }}
              onPointerMove={(event) => drag(event, index)}
              onKeyDown={(event) => nudge(event, index)}
            />
          ))}
        </div>
      </div>
      <div
        role="group"
        aria-label="Ready-made shapes"
        className="grid grid-cols-4 gap-2 sm:grid-cols-8"
      >
        {SHAPES.map((shape) => (
          <button
            key={shape.name}
            type="button"
            onClick={() => {
              setKind("polygon");
              setCorners(shape.corners);
              setActive(0);
            }}
            className="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border border-border p-2 text-center text-xs text-muted hover:border-border-strong hover:text-foreground"
          >
            <span
              aria-hidden="true"
              className="block size-9 bg-accent"
              style={{
                clipPath: clipValue({
                  kind: "polygon",
                  corners: shape.corners,
                }),
              }}
            />
            {shape.name}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          label="Kind of shape"
          options={KINDS}
          value={kind}
          onChange={setKind}
        />
        {kind === "polygon" && (
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={corners.length >= MAX_CORNERS}
              onClick={() => setCorners(addCorner(corners))}
            >
              <Plus aria-hidden="true" />
              Add a corner
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={corners.length <= MIN_CORNERS}
              onClick={() =>
                setCorners(corners.filter((_, index) => index !== selected))
              }
            >
              <Trash2 aria-hidden="true" />
              Remove corner {selected + 1}
            </Button>
          </>
        )}
        <Checkbox
          label="Move in steps of 5%"
          checked={raster}
          onChange={(event) => setRaster(event.target.checked)}
        />
      </div>
      {kind !== "polygon" && (
        <div className="grid gap-5 sm:grid-cols-2">
          {kind === "circle" ? (
            <Slider
              label="Radius"
              unit="%"
              min={1}
              max={100}
              value={round.radius}
              onChange={(radius) => setRound({ ...round, radius })}
            />
          ) : (
            <>
              <Slider
                label="Half the width"
                unit="%"
                min={1}
                max={100}
                value={round.across}
                onChange={(across) => setRound({ ...round, across })}
              />
              <Slider
                label="Half the height"
                unit="%"
                min={1}
                max={100}
                value={round.down}
                onChange={(down) => setRound({ ...round, down })}
              />
            </>
          )}
        </div>
      )}
      <CodeOutput label="CSS" code={`clip-path: ${value};`} />
      <PictureInput picture={picture} />
      <div className="space-y-2">
        <Button variant="secondary" onClick={() => void save()}>
          <Download aria-hidden="true" />
          Save the cut picture as PNG
        </Button>
        {failed && (
          <p role="alert" className="text-sm text-danger">
            The picture couldn&apos;t be made. Try a smaller one.
          </p>
        )}
      </div>
    </div>
  );
};

export default ClipPathGenerator;
