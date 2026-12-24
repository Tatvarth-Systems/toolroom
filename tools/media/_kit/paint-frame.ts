import type { Size } from "@/tools/image/_kit/size-plan";

import { fitInside } from "./sizes";

export type Context =
  CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Draws a picture into a box. Works for frames of the engine and for a video element alike. */
type Draw = (
  context: Context,
  x: number,
  y: number,
  width: number,
  height: number,
) => void;

/** Longer side of the tiny copy that becomes the blurred background. */
const TINY = 20;

/** Makes a canvas that scales smoothly. */
const makeLayer = (width: number, height: number) => {
  const canvas = new OffscreenCanvas(
    Math.max(2, Math.round(width)),
    Math.max(2, Math.round(height)),
  );
  const context = canvas.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  return { canvas, context };
};

/**
 * Prepares to place pictures of one size in the middle of another shape. The space around is one color,
 * or the picture itself out of focus. All canvases are kept, since this runs for every frame.
 */
export const createFramer = (size: Size, fill: string) => {
  // Shrinking a lot and growing again step by step blurs, also in Safari, which has no canvas filters.
  const layers =
    fill === "blur"
      ? Array.from(
          {
            length: Math.max(
              1,
              Math.ceil(Math.log2(Math.max(size.width, size.height) / TINY)),
            ),
          },
          (_, step) => {
            const scale =
              (TINY * 2 ** step) / Math.max(size.width, size.height);
            return makeLayer(size.width * scale, size.height * scale);
          },
        )
      : [];
  return (context: Context, source: Size, draw: Draw) => {
    if (layers.length) {
      const [{ canvas, context: tiny }] = layers;
      const zoom = Math.max(
        canvas.width / source.width,
        canvas.height / source.height,
      );
      const [width, height] = [source.width * zoom, source.height * zoom];
      draw(
        tiny,
        (canvas.width - width) / 2,
        (canvas.height - height) / 2,
        width,
        height,
      );
      // A little darker, so that the picture stands out.
      tiny.fillStyle = "rgb(0 0 0 / 0.2)";
      tiny.fillRect(0, 0, canvas.width, canvas.height);
      layers.slice(1).forEach((layer, index) => {
        const { width: across, height: down } = layer.canvas;
        layer.context.drawImage(layers[index].canvas, 0, 0, across, down);
      });
      context.drawImage(layers.at(-1)!.canvas, 0, 0, size.width, size.height);
    } else {
      context.fillStyle = fill;
      context.fillRect(0, 0, size.width, size.height);
    }
    const inner = fitInside(source, size);
    draw(
      context,
      Math.round((size.width - inner.width) / 2),
      Math.round((size.height - inner.height) / 2),
      inner.width,
      inner.height,
    );
  };
};
