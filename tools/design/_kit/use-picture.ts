"use client";

import { useMemo, useRef, useState } from "react";

import { useHydrated } from "@/lib/use-hydrated";
import { openPhoto, type Photo } from "@/tools/security/_kit/photo";
import { usePastedImage } from "@/tools/security/_kit/use-pasted-image";

import { drawSample } from "./sample-picture";

/** Holds the picture a tool works on. A drawn sample stands in until the visitor opens their own. */
export const usePicture = (
  /** Opens a file. Must be the same function on every render, like the next one. */
  read: (file: File) => Promise<Photo> = openPhoto,
  draw: () => HTMLCanvasElement = drawSample,
) => {
  const [opened, setOpened] = useState<Photo>();
  const [error, setError] = useState("");
  const hydrated = useHydrated();
  /** Counts pictures, so a slow one can't replace a newer one. */
  const turn = useRef(0);
  const sample = useMemo<Photo | undefined>(
    () =>
      hydrated
        ? {
            canvas: draw(),
            name: "sample",
            isPhoto: false,
            reduced: false,
          }
        : undefined,
    [hydrated, draw],
  );

  /** Opens a picture from the device, or says why that didn't work. */
  const open = async (file: File) => {
    const mine = ++turn.current;
    setError("");
    try {
      const next = await read(file);
      if (mine === turn.current) setOpened(next);
    } catch (problem) {
      if (mine === turn.current)
        setError(problem instanceof Error ? problem.message : String(problem));
    }
  };
  usePastedImage((file) => void open(file));

  return { photo: opened ?? sample, isSample: !opened, error, open };
};

export type PictureState = ReturnType<typeof usePicture>;
