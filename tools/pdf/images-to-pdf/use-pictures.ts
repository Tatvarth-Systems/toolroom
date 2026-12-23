"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { readFormat } from "@/tools/security/_kit/image-parts";

/** A picture in the list, first without a view until it has been opened. */
export type ListedPicture = {
  key: string;
  file: File;
  /** Size as shown, before the visitor turns it. Zero until it has been opened. */
  width: number;
  height: number;
  turn: number;
  /** Small view as a data address. */
  thumb: string;
};

/** Longest side of the small view, enough for the preview of a page. */
const SIDE = 640;

/** Opens a picture and makes its small view on white, which is how the PDF will show it. */
const openPicture = async (file: File) => {
  const bitmap = await createImageBitmap(file).catch(() => undefined);
  if (!bitmap) {
    const head = await file.slice(0, 64).arrayBuffer();
    throw new Error(
      readFormat(new Uint8Array(head)) === "HEIC"
        ? `${file.name}: this browser can't open HEIC photos. Safari can, or save the photo as JPEG first.`
        : `${file.name} couldn't be opened as a picture.`,
    );
  }
  const { width, height } = bitmap;
  const scale = Math.min(1, SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const pen = canvas.getContext("2d")!;
  pen.imageSmoothingQuality = "high";
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const thumb = canvas.toDataURL("image/jpeg", 0.8);
  canvas.width = 0;
  return { width, height, thumb };
};

/** Keeps the list of pictures and opens them one after the other, since large photos need a lot of memory. */
export const usePictures = () => {
  const [pictures, setPictures] = useState<readonly ListedPicture[]>([]);
  const [problems, setProblems] = useState<readonly string[]>([]);
  const count = useRef(0);
  const queue = useRef(Promise.resolve());
  const isGone = useRef(false);
  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
    };
  }, []);

  /** Adds files to the end of the list. */
  const add = useCallback((files: readonly File[]) => {
    const added = files.map((file): ListedPicture => ({
      key: `i${(count.current += 1)}`,
      file,
      width: 0,
      height: 0,
      turn: 0,
      thumb: "",
    }));
    setProblems([]);
    setPictures((current) => [...current, ...added]);
    for (const { key, file } of added)
      queue.current = queue.current.then(async () => {
        if (isGone.current) return;
        try {
          const opened = await openPicture(file);
          setPictures((current) =>
            current.map((picture) =>
              picture.key === key ? { ...picture, ...opened } : picture,
            ),
          );
        } catch (problem) {
          setPictures((current) =>
            current.filter((picture) => picture.key !== key),
          );
          setProblems((current) => [...current, (problem as Error).message]);
        }
      });
  }, []);

  return { pictures, setPictures, problems, add };
};
