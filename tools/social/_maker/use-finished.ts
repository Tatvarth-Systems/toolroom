"use client";

import { useEffect, useRef, useState } from "react";

import { dressPicture, type Dress } from "@/tools/image/_kit/dress";
import type { Size } from "@/tools/image/_kit/size-plan";

/** Waits until a drag pauses, since previews are only looked at then. */
const PAUSE = 150;

/** Puts texts and logo on a background, for previews that need the finished picture. */
export const useFinished = (
  ground: ImageBitmap | undefined,
  dress: Dress,
  { width }: Size,
): ImageBitmap | undefined => {
  const [finished, setFinished] = useState<ImageBitmap>();
  const latest = useRef(dress);
  const key = JSON.stringify(dress);
  useEffect(() => {
    latest.current = dress;
  });
  useEffect(() => {
    if (!ground) return;
    let live = true;
    const timer = setTimeout(
      () =>
        void dressPicture(
          ground,
          { dress: latest.current },
          ground.width / width,
        ).then(
          (canvas) => {
            if (live) setFinished(canvas.transferToImageBitmap());
          },
          // The preview stays as it was; saving tells what is wrong.
          () => undefined,
        ),
      PAUSE,
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [ground, key, width]);
  return finished;
};
