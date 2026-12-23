"use client";

import { useCallback, useState } from "react";

import {
  cleanImage,
  readFormat,
  splitImage,
} from "@/tools/security/_kit/image-parts";

import { pictureKey } from "./logic";

/** Largest text that stays quick to preview. */
const MOST_TEXT = 5 * 1024 * 1024;

/** Longest side of a picture in pixels, enough for sharp print across A4. */
const MOST_SIDE = 2400;

/** Pictures below this size in bytes go in as they are. */
const SMALL_PICTURE = 1_500_000;

/** Tells pictures from text. Some systems give no type for files that they don't know. */
const isPicture = ({ type, name }: File): boolean =>
  type.startsWith("image/") || /\.(?:png|jpe?g|gif|webp|svg|avif)$/i.test(name);

/** Reads a file as a data address. */
const readAddress = (file: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Leaves out what a photo tells beside the picture, such as the place, since a browser may copy it into the PDF. */
const withoutNotes = async (file: File): Promise<Blob> => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { type } = file;
  return readFormat(bytes)
    ? new Blob([cleanImage(splitImage(bytes))], { type })
    : file;
};

/** Reads a picture, and makes very large ones smaller so that writing stays quick. */
const readPicture = async (file: File): Promise<string> => {
  if (file.size < SMALL_PICTURE) return readAddress(await withoutNotes(file));
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MOST_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const pen = canvas.getContext("2d")!;
  pen.imageSmoothingQuality = "high";
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.9);
};

/** Keeps the text and the pictures that belong to it. */
export const useMarkdownFiles = () => {
  const [text, setText] = useState("");
  const [pictures, setPictures] = useState<ReadonlyMap<string, string>>(
    new Map(),
  );
  const [fileName, setFileName] = useState<string>();
  const [problem, setProblem] = useState<string>();

  /** Opens a text and any number of pictures, in any order. */
  const open = useCallback(async (files: readonly File[]) => {
    setProblem(undefined);
    const document = files.find((file) => !isPicture(file));
    if (document && document.size > MOST_TEXT)
      setProblem(`${document.name} is larger than 5 MB.`);
    else if (document) {
      setText(await document.text());
      setFileName(document.name.replace(/\.[^.]+$/, ""));
    }
    const opened: [string, string][] = [];
    for (const file of files.filter(isPicture))
      try {
        opened.push([pictureKey(file.name), await readPicture(file)]);
      } catch {
        setProblem(`${file.name} couldn't be opened as a picture.`);
      }
    if (opened.length)
      setPictures((current) => new Map([...current, ...opened]));
  }, []);

  /** Starts over with other text, or with none. */
  const replace = useCallback((next: string) => {
    setText(next);
    setFileName(undefined);
    setPictures(new Map());
    setProblem(undefined);
  }, []);

  return { text, setText, pictures, fileName, problem, open, replace };
};
