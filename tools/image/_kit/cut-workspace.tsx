"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { LoaderCircle, Redo2, Undo2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { uniqueNames } from "@/tools/data/_table/zip";
import { CHECKERBOARD } from "@/tools/design/_kit/css";
import { Slider } from "@/tools/design/_kit/slider";
import { useLeaveWarning } from "@/tools/pdf/_editor/use-leave-warning";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";

import { toHex } from "./cut";
import type { Backing, Cut } from "./cut-out";
import { FormatSelect } from "./format-options";
import { fineQuality, stemOf, type FormatChoice } from "./formats";
import type { Point } from "./marks";
import { Thumb } from "./picture-list";
import { runJob } from "./run-job";
import { SaveWork } from "./save-work";
import { paintStrokes, type Stroke } from "./strokes";
import { useJob } from "./use-job";
import {
  isOpen,
  titleOf,
  type OpenPicture,
  type PicturesState,
} from "./use-pictures";

const BACKINGS = [
  { value: "none", label: "See-through" },
  { value: "color", label: "One color" },
  { value: "blur", label: "Blurred" },
] as const;

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#111827", label: "Black" },
  { value: "#dbeafe", label: "Light blue" },
  { value: "#438edb", label: "Blue" },
  { value: "#dc2626", label: "Red" },
] as const;

const ZOOMS = [
  { value: "1", label: "Whole picture" },
  { value: "2", label: "2 times" },
  { value: "4", label: "4 times" },
] as const;

export type CutTool = "look" | "pick" | "erase" | "keep";

/** The lines of the brush on one picture, with those that were undone. */
type Brushwork = { done: readonly Stroke[]; undone: readonly Stroke[] };

const NOTHING: Brushwork = { done: [], undone: [] };

/** Shows a picture without its background, and follows the brush. */
const CutCanvas = ({
  picture: { look },
  cut,
  backing,
  strokes,
  tool,
  brush,
  zoom,
  isBefore,
  onStroke,
  onPick,
}: {
  picture: OpenPicture;
  cut: Cut;
  backing: Backing;
  strokes: readonly Stroke[];
  tool: CutTool;
  /** Width of the brush in pixels of the picture. */
  brush: number;
  zoom: number;
  isBefore: boolean;
  /** Gets a new line, or the last one with one more point. */
  onStroke: (stroke: Stroke, isNew: boolean) => void;
  onPick?: (at: Point, color: string) => void;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const under = useRef<HTMLCanvasElement>(null);
  const line = useRef<Stroke | null>(null);
  const [at, setAt] = useState<Point>();
  const preview = look.preview!;
  const scale = preview.width / look.width;
  const blur = backing.kind === "blur" ? backing.strength : undefined;
  const { output, error } = useJob(
    "cutLook",
    { picture: preview, cut, scale, blur },
    "",
  );
  // The last version stays until the next one is ready.
  const [shown, setShown] = useState(output);
  if (output && output !== shown) setShown(output);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.canvas.width = preview.width;
    context.canvas.height = preview.height;
    if (isBefore || !shown) context.drawImage(preview, 0, 0);
    else {
      context.drawImage(shown.front, 0, 0);
      paintStrokes(context, preview, strokes, scale);
    }
  }, [preview, shown, strokes, scale, isBefore]);

  useEffect(() => {
    const context = under.current?.getContext("2d");
    if (!context || !shown?.behind) return;
    context.canvas.width = shown.behind.width;
    context.canvas.height = shown.behind.height;
    context.drawImage(shown.behind, 0, 0);
  }, [shown, blur]);

  /** Tells where on the real picture the pointer is. */
  const pointOf = (event: PointerEvent): Point => {
    const box = canvas.current!.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * look.width,
      y: ((event.clientY - box.top) / box.height) * look.height,
    };
  };

  /** Reads the color of the photo at a place. */
  const colorAt = ({ x, y }: Point): string => {
    const spot = document.createElement("canvas").getContext("2d")!;
    spot.drawImage(preview, -Math.floor(x * scale), -Math.floor(y * scale));
    return toHex([...spot.getImageData(0, 0, 1, 1).data.subarray(0, 3)]);
  };

  /** Begins a line, or picks a color. */
  const press = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary || tool === "look" || isBefore)
      return;
    const point = pointOf(event);
    if (tool === "pick") {
      onPick?.(point, colorAt(point));
      return;
    }
    canvas.current?.setPointerCapture(event.pointerId);
    line.current = { isKeep: tool === "keep", width: brush, points: [point] };
    onStroke(line.current, true);
  };

  /** Goes on with the line. */
  const move = (event: PointerEvent) => {
    const point = pointOf(event);
    setAt(point);
    const now = line.current;
    if (!now) return;
    const last = now.points[now.points.length - 1];
    if (Math.hypot(point.x - last.x, point.y - last.y) < brush / 12) return;
    line.current = { ...now, points: [...now.points, point] };
    onStroke(line.current, false);
  };

  /** Ends the line. */
  const release = () => {
    line.current = null;
  };

  const isBrush = (tool === "erase" || tool === "keep") && !isBefore;
  const ratio = look.width / look.height;
  return (
    <div className="space-y-2">
      <div className="max-h-[75vh] overflow-auto rounded-lg border border-border bg-surface-muted p-3">
        <div
          className="relative mx-auto overflow-hidden"
          style={{
            aspectRatio: `${look.width} / ${look.height}`,
            width: `calc(min(100%, max(calc(60vh * ${ratio}), 12rem)) * ${zoom})`,
            background:
              backing.kind === "color" && !isBefore
                ? backing.color
                : CHECKERBOARD,
          }}
        >
          {blur && !isBefore && (
            <canvas
              ref={under}
              aria-hidden="true"
              className="absolute inset-0 size-full"
            />
          )}
          <canvas
            ref={canvas}
            role="img"
            aria-label={
              isBefore
                ? "The photo as it was"
                : "The picture as it will be saved"
            }
            onPointerDown={press}
            onPointerMove={move}
            onPointerUp={release}
            onPointerCancel={release}
            onPointerLeave={() => setAt(undefined)}
            className={cn(
              "absolute inset-0 size-full select-none",
              tool === "pick" && "cursor-crosshair",
              isBrush && "cursor-none touch-none",
            )}
          />
          {isBrush && at && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -translate-1/2 rounded-full border-2 border-white outline outline-black"
              style={{
                left: `${(at.x / look.width) * 100}%`,
                top: `${(at.y / look.height) * 100}%`,
                width: `${(brush / look.width) * 100}%`,
                aspectRatio: 1,
              }}
            />
          )}
        </div>
      </div>
      <StatusLine error={error} />
    </div>
  );
};

/** Lists the pictures to choose from, with a way to take each off. */
const PictureStrip = ({
  pictures,
  shown,
  onSelect,
  problems,
  isWaiting,
}: {
  pictures: PicturesState;
  shown?: number;
  onSelect: (id: number) => void;
  problems?: ReadonlyMap<number, string>;
  isWaiting: (picture: OpenPicture) => boolean;
}) => (
  <ul className="flex flex-wrap gap-2">
    {pictures.entries.map((entry) => {
      const problem = entry.error ?? problems?.get(entry.id);
      const isBusy = !problem && (!isOpen(entry) || isWaiting(entry));
      return (
        <li
          key={entry.id}
          className={cn(
            "flex max-w-full items-center gap-2 rounded-lg border border-border bg-surface p-1.5 text-sm",
            entry.id === shown && "border-accent bg-accent-soft",
          )}
        >
          {isOpen(entry) && (
            <button
              type="button"
              aria-pressed={entry.id === shown}
              aria-label={`Show ${titleOf(entry)}`}
              onClick={() => onSelect(entry.id)}
              className="shrink-0 cursor-pointer rounded-md"
            >
              <Thumb picture={entry} className="size-12" />
            </button>
          )}
          <div className="max-w-60 min-w-0">
            <p className="truncate font-medium">{titleOf(entry)}</p>
            {problem && <p className="text-danger">{problem}</p>}
          </div>
          {isBusy && (
            <LoaderCircle
              className="size-4 shrink-0 animate-spin text-accent"
              aria-label="Working"
            />
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove ${titleOf(entry)}`}
            onClick={() => pictures.remove(entry.id)}
          >
            <X aria-hidden="true" />
          </Button>
        </li>
      );
    })}
  </ul>
);

/** Where backgrounds are taken away: preview, brush, new background, and saving one or all pictures. */
export const CutWorkspace = ({
  pictures,
  cutFor,
  problems,
  canBlur = false,
  onPick,
  suffix,
  zipName,
  children,
}: {
  pictures: PicturesState;
  /** Tells how to cut a picture, or nothing while that isn't known yet. */
  cutFor: (picture: OpenPicture) => Cut | undefined;
  /** What went wrong with single pictures. */
  problems?: ReadonlyMap<number, string>;
  canBlur?: boolean;
  /** Gets the place and color that were clicked; adds a tool for that. */
  onPick?: (picture: OpenPicture, at: Point, color: string) => void;
  suffix: string;
  zipName: string;
  /** Settings for the cut of the picture on the screen. */
  children?: (picture: OpenPicture) => ReactNode;
}) => {
  const [chosen, setChosen] = useState<number>();
  const [tool, setTool] = useState<CutTool>(onPick ? "pick" : "look");
  const [thick, setThick] = useState(5);
  const [zoom, setZoom] = useState<(typeof ZOOMS)[number]["value"]>("1");
  const [isBefore, setBefore] = useState(false);
  const [work, setWork] = useState<Readonly<Record<number, Brushwork>>>({});
  const [kind, setKind] = useState<Backing["kind"]>("none");
  const [color, setColor] = useState("#ffffff");
  const [strength, setStrength] = useState(40);
  const [isTrimmed, setTrimmed] = useState(false);
  const [format, setFormat] = useState<FormatChoice>("png");
  const [saved, setSaved] = useState(work);
  useLeaveWarning(work !== saved);

  const open = pictures.entries.filter(isOpen);
  const shown = open.find(({ id }) => id === chosen) ?? open[0];
  const cut = shown && cutFor(shown);
  const { done, undone } = (shown && work[shown.id]) || NOTHING;
  const backing: Backing =
    kind === "color"
      ? { kind, color }
      : kind === "blur"
        ? { kind, strength }
        : { kind };

  /** Changes the lines of the brush on the picture that is shown. */
  const brushOn = (change: (now: Brushwork) => Brushwork) =>
    shown &&
    setWork((all) => ({
      ...all,
      [shown.id]: change(all[shown.id] ?? NOTHING),
    }));

  const ready = open.flatMap((picture) => {
    const how = cutFor(picture);
    return how ? [{ picture, cut: how }] : [];
  });
  const isPending = pictures.entries.some(
    (entry) =>
      !entry.error &&
      !problems?.has(entry.id) &&
      !(isOpen(entry) && cutFor(entry)),
  );
  const quality = fineQuality(format, "PNG");
  const canTrim = kind !== "blur";
  const settings = {
    backing,
    isTrimmed: isTrimmed && canTrim,
    format,
    quality,
  };

  /** Cuts out all pictures in their full size. */
  const run = async () => {
    const names = uniqueNames(
      ready.map(
        ({ picture }) =>
          `${stemOf(picture.file.name)}${picture.look.pages > 1 ? `-page-${picture.page + 1}` : ""}-${suffix}.${format}`,
      ),
    );
    const files = [];
    for (const [index, { picture, cut: how }] of ready.entries())
      files.push({
        ...(await runJob("cutSave", {
          ...settings,
          file: picture.file,
          page: picture.page,
          cut: how,
          strokes: work[picture.id]?.done ?? [],
        })),
        name: names[index],
      });
    return files;
  };

  const tools = [
    ...(onPick ? [{ value: "pick", label: "Pick color" } as const] : []),
    { value: "look", label: "Look" } as const,
    { value: "erase", label: "Erase" } as const,
    { value: "keep", label: "Bring back" } as const,
  ];
  const brush = shown
    ? (Math.min(shown.look.width, shown.look.height) * thick) / 100
    : 1;

  return (
    <div className="space-y-5">
      {(pictures.entries.length > 1 || !shown || problems?.has(shown.id)) && (
        <PictureStrip
          pictures={pictures}
          shown={shown?.id}
          onSelect={setChosen}
          problems={problems}
          isWaiting={(picture) => !cutFor(picture)}
        />
      )}
      {shown && cut && (
        <>
          <OptionBar>
            <SegmentedControl
              label="What the pointer does"
              value={tool}
              options={tools}
              onChange={setTool}
              className="flex-wrap"
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Undo the brush"
              disabled={!done.length}
              onClick={() =>
                brushOn((now) => ({
                  done: now.done.slice(0, -1),
                  undone: [...now.done.slice(-1), ...now.undone],
                }))
              }
            >
              <Undo2 aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Redo the brush"
              disabled={!undone.length}
              onClick={() =>
                brushOn((now) => ({
                  done: [...now.done, ...now.undone.slice(0, 1)],
                  undone: now.undone.slice(1),
                }))
              }
            >
              <Redo2 aria-hidden="true" />
            </Button>
            <InlineSelect
              label="Zoom"
              value={zoom}
              options={ZOOMS}
              onChange={setZoom}
            />
            <Checkbox
              label="Show the original"
              checked={isBefore}
              onChange={(event) => setBefore(event.target.checked)}
            />
          </OptionBar>
          {(tool === "erase" || tool === "keep") && (
            <div className="max-w-sm">
              <Slider
                label="Size of the brush"
                min={1}
                max={25}
                value={thick}
                onChange={setThick}
              />
            </div>
          )}
          <CutCanvas
            key={shown.id}
            picture={shown}
            cut={cut}
            backing={backing}
            strokes={done}
            tool={tool}
            brush={brush}
            zoom={Number(zoom)}
            isBefore={isBefore}
            onStroke={(stroke, isNew) =>
              brushOn((now) => ({
                done: [...(isNew ? now.done : now.done.slice(0, -1)), stroke],
                undone: [],
              }))
            }
            onPick={onPick && ((at, picked) => onPick(shown, at, picked))}
          />
          {children?.(shown)}
          <OptionBar>
            <SegmentedControl
              label="New background"
              value={kind}
              options={
                canBlur
                  ? BACKINGS
                  : BACKINGS.filter(({ value }) => value !== "blur")
              }
              onChange={setKind}
            />
            {kind === "color" && (
              <ColorChoice
                label="Color"
                value={color}
                colors={COLORS}
                onChange={setColor}
              />
            )}
            {canTrim && (
              <Checkbox
                label="Cut off empty edges"
                checked={isTrimmed}
                onChange={(event) => setTrimmed(event.target.checked)}
              />
            )}
          </OptionBar>
          {kind === "blur" && (
            <div className="max-w-sm">
              <Slider
                label="Blur"
                unit="%"
                min={5}
                max={100}
                value={strength}
                onChange={setStrength}
              />
            </div>
          )}
        </>
      )}
      <SaveWork
        work={JSON.stringify([
          settings,
          ready.map(({ picture, cut: how }) => [
            picture.id,
            how,
            work[picture.id]?.done,
          ]),
        ])}
        run={ready.length && !isPending ? run : undefined}
        zipName={zipName}
        onClear={() => {
          pictures.clear();
          setWork({});
          setSaved({});
        }}
        clearLabel="Start over"
        onSaved={() => setSaved(work)}
      >
        <FormatSelect value={format} onChange={setFormat} without={["same"]} />
      </SaveWork>
      {format === "jpg" && kind === "none" && (
        <p className="text-sm text-muted">
          A JPG can&apos;t be see-through, so the background becomes white. Save
          as PNG or WebP to keep it.
        </p>
      )}
    </div>
  );
};
