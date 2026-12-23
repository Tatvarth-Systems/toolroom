"use client";

import { useCallback, useMemo, useState } from "react";

import { openLogo } from "@/tools/design/_kit/icon-canvas";
import { copyCanvas, savePhoto } from "@/tools/security/_kit/photo";

import type { MarkPictures } from "./marks";
import type { PictureUrls } from "./marks-layer";

/** A picture that can be put on pages, already without the notes of the camera. */
export type MarkPicture = {
  id: string;
  name: string;
  url: string;
  type: "png" | "jpeg";
  bytes: Uint8Array<ArrayBuffer>;
  width: number;
  height: number;
};

/** Longest side that is kept, enough for a full page at 250 dots per inch. */
const LONGEST = 3000;

let count = 0;

/** Turns a canvas into a picture for pages. Only photos are stored as JPEG, which has no clear parts. */
export const pictureFrom = async (
  canvas: HTMLCanvasElement,
  name: string,
  isPhoto = false,
): Promise<MarkPicture> => {
  const small =
    Math.max(canvas.width, canvas.height) > LONGEST
      ? copyCanvas(canvas, LONGEST)
      : canvas;
  const blob = await savePhoto(small, isPhoto ? "jpg" : "png");
  const url = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("The picture couldn't be read."));
    reader.readAsDataURL(blob);
  });
  count += 1;
  return {
    id: `picture-${count}`,
    name,
    url,
    type: isPhoto ? "jpeg" : "png",
    bytes: new Uint8Array(await blob.arrayBuffer()),
    width: small.width,
    height: small.height,
  };
};

/** Keeps the pictures that marks refer to by name. */
export const useMarkPictures = () => {
  const [pictures, setPictures] = useState<readonly MarkPicture[]>([]);
  const [error, setError] = useState("");

  /** Keeps a picture that is ready. */
  const keep = useCallback((picture: MarkPicture) => {
    setPictures((current) => [...current, picture]);
    return picture;
  }, []);

  /** Opens a picture file, or says why that didn't work. */
  const open = useCallback(
    async (file: File): Promise<MarkPicture | undefined> => {
      setError("");
      try {
        const { canvas, name, isPhoto } = await openLogo(file);
        return keep(await pictureFrom(canvas, name, isPhoto));
      } catch (problem) {
        setError(problem instanceof Error ? problem.message : String(problem));
        return undefined;
      }
    },
    [keep],
  );

  const urls = useMemo(
    (): PictureUrls =>
      Object.fromEntries(pictures.map(({ id, url }) => [id, url])),
    [pictures],
  );

  /** Gives the files of the pictures that are really used. */
  const filesOf = useCallback(
    (ids: ReadonlySet<string>): MarkPictures =>
      Object.fromEntries(
        pictures
          .filter(({ id }) => ids.has(id))
          .map(({ id, type, bytes }) => [id, { type, bytes }]),
      ),
    [pictures],
  );

  return { pictures, urls, error, open, keep, filesOf };
};
