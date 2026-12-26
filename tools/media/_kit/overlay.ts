import type { Size } from "@/tools/image/_kit/size-plan";
import {
  isLight,
  paintWatermark,
  type Watermark,
} from "@/tools/image/_kit/watermark";
import type { Spot } from "@/tools/image/_kit/watermark-plan";
import { cssFont, installFace, type FontName } from "@/tools/pdf/_marks/fonts";

import { toRuns, wrapRuns, type Run } from "./cue-lines";
import { cuesAt, type Cue } from "./cues";
import type { Context } from "./paint-frame";
import type { Range } from "./types";

/** How subtitles look on a video. */
export type CueLook = {
  font: FontName;
  bold: boolean;
  color: string;
  /** What keeps the letters readable. */
  ground: "edge" | "plate" | "shadow" | "none";
  /** Letter height in percent of the shorter side. */
  size: number;
  place: "bottom" | "top";
  /** Space to the edge in percent of the height. */
  space: number;
};

/** Something that lies on every picture of a video. All of it is plain data. */
export type Overlay =
  | { kind: "cues"; cues: readonly Cue[]; look: CueLook }
  | {
      kind: "mark";
      watermark: Watermark;
      /** When it is shown; all the time if left out. */
      range?: Range;
      /** Seconds after which it goes to the next corner. */
      wander?: number;
    };

/** Draws an overlay for a moment. */
export type OverlayPainter = (context: Context, time: number) => void;

/** Space between lines as a share of the letter height. */
const LINE = 1.25;

/** Corners in the order in which a mark visits them. */
const CORNERS: readonly Spot[] = [
  "bottom-right",
  "top-left",
  "top-right",
  "bottom-left",
];

/** Gives the corner for a moment. */
export const cornerAt = (time: number, wander: number): Spot =>
  CORNERS[Math.floor(Math.max(0, time) / wander) % CORNERS.length];

/** Makes an empty layer. */
const makeLayer = ({ width, height }: Size) => {
  const canvas = new OffscreenCanvas(width, height);
  return { canvas, context: canvas.getContext("2d")! };
};

/** Writes the subtitles of one moment onto a layer. */
const paintCues = (
  context: Context,
  { width, height }: Size,
  cues: readonly Cue[],
  { font, bold, color, ground, size, place, space }: CueLook,
) => {
  const letters = (Math.min(width, height) * size) / 100;
  /** Chooses the font for a piece. */
  const dress = (run: Run) => {
    context.font = cssFont(
      { font, bold: bold || run.b, italic: run.i },
      letters,
    );
  };
  /** Measures pieces side by side. */
  const measure = (runs: readonly Run[]) =>
    runs.reduce((sum, run) => {
      dress(run);
      return sum + context.measureText(run.text).width;
    }, 0);
  const lines = cues.flatMap(({ text }) =>
    wrapRuns(toRuns(text), width * 0.9, measure),
  );
  const step = letters * LINE;
  const room = (height * space) / 100;
  const top = place === "top" ? room : height - room - lines.length * step;
  const dark = isLight(color) ? "#000000" : "#ffffff";
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  context.lineJoin = "round";
  const placed = lines.map((line, index) => {
    const wide = measure(line);
    return { line, wide, x: (width - wide) / 2, y: top + index * step };
  });
  if (ground === "plate") {
    context.fillStyle =
      dark === "#000000" ? "rgb(0 0 0 / 0.75)" : "rgb(255 255 255 / 0.8)";
    // One shape for all lines, or overlaps would be darker.
    context.beginPath();
    for (const { x, y, wide } of placed)
      context.rect(x - letters * 0.35, y, wide + letters * 0.7, step + 0.5);
    context.fill();
  }
  for (const { line, x, y } of placed) {
    const base = y + step / 2 + letters * 0.35;
    /** Goes through the pieces of the line from left to right. */
    const walk = (draw: (run: Run, at: number, wide: number) => void) => {
      let at = x;
      for (const run of line) {
        dress(run);
        const wide = context.measureText(run.text).width;
        draw(run, at, wide);
        at += wide;
      }
    };
    // The edge of all pieces comes first, so that none covers the letters beside it.
    if (ground === "edge")
      walk(({ text }, at) => {
        context.strokeStyle = dark;
        context.lineWidth = letters * 0.16;
        context.strokeText(text, at, base);
      });
    if (ground === "shadow") {
      context.shadowColor = dark;
      context.shadowBlur = letters * 0.2;
      context.shadowOffsetX = letters * 0.05;
      context.shadowOffsetY = letters * 0.05;
    }
    walk(({ text, u }, at, wide) => {
      context.fillStyle = color;
      context.fillText(text, at, base);
      if (u)
        context.fillRect(
          at,
          base + letters * 0.1,
          wide,
          Math.max(1, letters * 0.06),
        );
    });
    context.shadowColor = "transparent";
    context.shadowBlur = 0;
    context.shadowOffsetX = 0;
    context.shadowOffsetY = 0;
  }
};

/** Loads fonts and logos, then gives a function that draws the overlay on a picture of this size. */
export const prepareOverlay = async (
  overlay: Overlay,
  size: Size,
): Promise<OverlayPainter> => {
  if (overlay.kind === "mark") {
    const { watermark, range, wander } = overlay;
    const isMoving = wander && watermark.place !== "all";
    const layers = new Map<string, OffscreenCanvas>();
    // Each place is painted once and then only copied, which is fast enough for every frame.
    for (const place of isMoving ? CORNERS : [watermark.place]) {
      const { canvas, context } = makeLayer(size);
      await paintWatermark(context, size, { ...watermark, place });
      layers.set(place, canvas);
    }
    return (context, time) => {
      if (range && (time < range.start || time >= range.end)) return;
      const place = isMoving ? cornerAt(time, wander) : watermark.place;
      context.drawImage(layers.get(place)!, 0, 0);
    };
  }
  const { cues, look } = overlay;
  const all = cues.map(({ text }) => text).join("");
  await Promise.all(
    [
      { bold: look.bold, italic: false },
      { bold: true, italic: false, tag: "<b>" },
      { bold: look.bold, italic: true, tag: "<i>" },
      { bold: true, italic: true, tag: "<i>" },
    ]
      .filter(({ tag }) => !tag || all.includes(tag))
      // Without the font, the one that stands in for it is used.
      .map((face) =>
        installFace({
          font: look.font,
          bold: face.bold,
          italic: face.italic,
        }).catch(() => undefined),
      ),
  );
  const { canvas, context: layer } = makeLayer(size);
  let shown = "";
  return (context, time) => {
    const now = cuesAt(cues, time);
    if (!now.length) return;
    // The same words stay for many frames, so they are written only once.
    const key = now.map(({ start, text }) => `${start} ${text}`).join("\n");
    if (key !== shown) {
      layer.clearRect(0, 0, size.width, size.height);
      paintCues(layer, size, now, look);
      shown = key;
    }
    context.drawImage(canvas, 0, 0);
  };
};
