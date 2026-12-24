"use client";

import { useEffect, useRef } from "react";

import { shrinkInSteps } from "@/tools/image/_kit/canvas";
import type { Rect, Size } from "@/tools/image/_kit/size-plan";

/** Shows a part of a finished picture at a width in CSS pixels, sharp on phones too. */
export const PartView = ({
  picture,
  size,
  part,
  width,
  label,
  className,
}: {
  picture: ImageBitmap;
  /** The real size, in whose pixels the part is given. */
  size: Size;
  part: Rect;
  width: number;
  label: string;
  className?: string;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { x, y, width: wide, height: high } = part;
  useEffect(() => {
    const target = canvas.current;
    const context = target?.getContext("2d");
    if (!target || !context) return;
    target.width = width * 2;
    target.height = Math.round((width * 2 * high) / wide);
    const small = picture.width / size.width;
    const drawn = shrinkInSteps(picture, target.width / (wide * small));
    const scale = drawn.width / size.width;
    context.imageSmoothingQuality = "high";
    context.drawImage(
      drawn,
      x * scale,
      y * scale,
      wide * scale,
      high * scale,
      0,
      0,
      target.width,
      target.height,
    );
  }, [picture, size.width, x, y, wide, high, width]);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      className={className}
      style={{ width, maxWidth: "100%", aspectRatio: `${wide} / ${high}` }}
    />
  );
};
