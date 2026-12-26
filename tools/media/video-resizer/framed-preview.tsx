"use client";

import { useEffect, useRef } from "react";

import type { Size } from "@/tools/image/_kit/size-plan";

import { createFramer } from "../_kit/paint-frame";
import { fitInside } from "../_kit/sizes";
import type { Stage } from "../_kit/use-stage";

/** Longer side of the preview in pixels. */
const SIDE = 800;

/** Shows the video in its new shape, drawn with the same code as the file. */
export const FramedPreview = ({
  stage,
  size,
  fill,
}: {
  stage: Stage;
  size: Size;
  fill: string;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height } = fitInside(size, { width: SIDE, height: SIDE });
  const { isPlaying, element: video } = stage.player;

  useEffect(() => {
    const element = video.current;
    const context = canvas.current?.getContext("2d");
    if (!element || !context) return;
    const place = createFramer({ width, height }, fill);
    let frame = 0;
    /** Draws the current moment, and goes on while the video plays. */
    const draw = () => {
      if (element.readyState >= 2)
        place(
          context,
          { width: element.videoWidth, height: element.videoHeight },
          (target, ...box) => target.drawImage(element, ...box),
        );
      if (isPlaying) frame = requestAnimationFrame(draw);
    };
    draw();
    element.addEventListener("loadeddata", draw);
    element.addEventListener("seeked", draw);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("loadeddata", draw);
      element.removeEventListener("seeked", draw);
    };
  }, [video, width, height, fill, isPlaying]);

  return (
    <div className="relative flex justify-center rounded-lg border border-border bg-surface-muted p-4">
      <video
        {...stage.video}
        aria-hidden="true"
        className="pointer-events-none absolute size-px opacity-0"
      />
      <canvas
        ref={canvas}
        width={width}
        height={height}
        role="img"
        aria-label="Preview of the new shape"
        className="max-h-[60vh] max-w-full rounded-md"
      />
    </div>
  );
};
