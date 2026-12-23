"use client";

import { useEffect, useRef } from "react";

import { CHECKERBOARD } from "@/tools/design/_kit/css";

import { paintTile } from "./paint-tiles";
import { scaleLayout, scaleToFit, type Layout } from "./tiles";
import type { OpenPicture } from "./use-pictures";

/** Shows a picture put together from several, drawn by the same code as the file. */
export const TilesCanvas = ({
  pictures,
  layout,
  longest = 1600,
  className,
}: {
  /** The pictures in the order the layout refers to, opened with a preview. */
  pictures: readonly OpenPicture[];
  layout: Layout;
  /** Longest side of the drawing on the screen. */
  longest?: number;
  className?: string;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(pictures);
  const key = JSON.stringify(layout);
  const ids = pictures.map(({ id }) => id).join();
  useEffect(() => {
    latest.current = pictures;
  });
  useEffect(() => {
    const target = canvas.current;
    const context = target?.getContext("2d");
    if (!target || !context) return;
    const whole = JSON.parse(key) as Layout;
    const { size, tiles, background, round } = scaleLayout(
      whole,
      scaleToFit(whole.size, longest, 6_000_000),
    );
    target.width = size.width;
    target.height = size.height;
    if (background) {
      context.fillStyle = background;
      context.fillRect(0, 0, size.width, size.height);
    }
    for (const tile of tiles) {
      const look = latest.current[tile.source]?.look;
      if (look?.preview) paintTile(context, look.preview, look, tile, round);
    }
  }, [key, ids, longest]);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label="The new picture"
      className={className}
      style={{ background: CHECKERBOARD }}
    />
  );
};
