"use client";

import { useEffect, useRef } from "react";

import { paintTile } from "@/tools/image/_kit/paint-tiles";
import type { Rect, Size } from "@/tools/image/_kit/size-plan";
import type { OpenPicture } from "@/tools/image/_kit/use-pictures";

/** Shows a part of a picture that was opened with a preview, drawn at a given number of pixels. */
export const PartCanvas = ({
  picture: { look },
  from,
  size: { width, height },
  label,
  className,
}: {
  picture: OpenPicture;
  /** Area in pixels of the real picture. */
  from: Rect;
  size: Size;
  label: string;
  className?: string;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { x, y, width: wide, height: high } = from;
  useEffect(() => {
    const target = canvas.current;
    const context = target?.getContext("2d");
    if (!target || !context || !look.preview) return;
    target.width = width;
    target.height = height;
    paintTile(context, look.preview, look, {
      source: 0,
      from: { x, y, width: wide, height: high },
      to: { x: 0, y: 0, width, height },
    });
  }, [look, x, y, wide, high, width, height]);
  return (
    <canvas ref={canvas} role="img" aria-label={label} className={className} />
  );
};
