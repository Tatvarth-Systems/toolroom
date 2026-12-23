"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { runJob } from "@/tools/image/_kit/run-job";
import { toBlob } from "@/tools/image/_kit/save-pictures";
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

/** Turns a HEIC photo into a JPG once when the browser can't read it, so that the PDF writer can. */
const readable = async (file: File): Promise<File> => {
  const head = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  if (readFormat(head) !== "HEIC") return file;
  const bitmap = await createImageBitmap(file).catch(() => undefined);
  bitmap?.close();
  if (bitmap) return file;
  const made = await runJob("make", {
    file,
    recipe: { format: "jpg", quality: 92 },
  }).catch((problem: Error) => {
    throw new Error(`${file.name}: ${problem.message}`);
  });
  return new File([toBlob(made)], file.name, { type: "image/jpeg" });
};

/** Opens a picture and makes its small view on white, which is how the PDF will show it. */
const openPicture = async (chosen: File) => {
  const file = await readable(chosen);
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`${file.name} couldn't be opened as a picture.`);
  });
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
  return { file, width, height, thumb };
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
