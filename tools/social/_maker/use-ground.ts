"use client";

import { useEffect, useState } from "react";

import { makeCanvas } from "@/tools/image/_kit/canvas";
import { scaleSize, type Size } from "@/tools/image/_kit/size-plan";
import type { OpenPicture } from "@/tools/image/_kit/use-pictures";

import { paintGround, type Ground } from "./ground";

/** Usual longest side of the version for the screen. */
const LONGEST = 1400;

/** Draws the background for the screen, and again whenever it changes. */
export const useGround = (
  { width, height }: Size,
  ground: Ground,
  photo?: OpenPicture,
  longest = LONGEST,
): ImageBitmap | undefined => {
  const [bitmap, setBitmap] = useState<ImageBitmap>();
  const key = JSON.stringify(ground);
  const look = photo?.look;
  useEffect(() => {
    // One drawing for each frame is enough while a slider moves.
    const frame = requestAnimationFrame(() => {
      const scale = Math.min(1, longest / Math.max(width, height));
      const { canvas, context } = makeCanvas(
        scaleSize({ width, height }, scale),
      );
      paintGround(
        context,
        canvas,
        JSON.parse(key) as Ground,
        look?.preview && { bitmap: look.preview, real: look },
      );
      setBitmap(canvas.transferToImageBitmap());
    });
    return () => cancelAnimationFrame(frame);
  }, [width, height, key, look, longest]);
  return bitmap;
};
