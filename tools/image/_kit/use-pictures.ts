"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { usePastedImage } from "@/tools/security/_kit/use-pasted-image";

import type { Look } from "./look";
import { runJob } from "./run-job";

/** A picture the visitor added, ready to work on. */
export type OpenPicture = {
  id: number;
  file: File;
  /** Page of a TIFF, counted from 0. */
  page: number;
  look: Look;
};

export type Entry = Omit<OpenPicture, "look"> & { look?: Look; error?: string };

let nextId = 1;

/** Keeps the pictures a tool works on, opened one after another; with `single`, a new one replaces the last. */
export const usePictures = ({
  single = false,
  preview,
  paste = true,
}: {
  single?: boolean;
  /** Longest side of a version to show on screen, when the tool needs one. */
  preview?: number;
  /** Whether a pasted picture is meant for this list, when a tool has several. */
  paste?: boolean;
} = {}) => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const isGone = useRef(false);
  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
    };
  }, []);

  /** Adds files and opens them. A file with several pages becomes one picture for each. */
  const add = useCallback(
    (files: readonly File[]) => {
      /** Opens one picture and puts it, or what went wrong, into the list. */
      const open = async ({ id, file, page }: Entry) => {
        const outcome = await runJob("look", { file, page, preview })
          .then((look) => ({ look }))
          .catch((problem: Error) => ({ error: problem.message }));
        if (isGone.current) return;
        const pages =
          "look" in outcome && !single && page === 0 ? outcome.look.pages : 1;
        const more = Array.from({ length: pages - 1 }, (_, index): Entry => ({
          id: nextId++,
          file,
          page: index + 1,
        }));
        setEntries((current) =>
          current.flatMap((entry) =>
            entry.id === id ? [{ ...entry, ...outcome }, ...more] : [entry],
          ),
        );
        more.forEach((entry) => void open(entry));
      };
      const added = (single ? files.slice(0, 1) : files).map((file): Entry => ({
        id: nextId++,
        file,
        page: 0,
      }));
      setEntries((current) => (single ? added : [...current, ...added]));
      added.forEach((entry) => void open(entry));
    },
    [single, preview],
  );
  usePastedImage((file) => paste && add([file]));

  /** Takes one picture off the list. */
  const remove = useCallback(
    (id: number) =>
      setEntries((current) => current.filter((entry) => entry.id !== id)),
    [],
  );

  /** Starts over. */
  const clear = useCallback(() => setEntries([]), []);

  /** Changes the order of the pictures, or takes some off the list. */
  const arrange = useCallback(
    (change: (entries: readonly Entry[]) => Entry[]) => setEntries(change),
    [],
  );

  return { entries, add, remove, arrange, clear };
};

export type PicturesState = ReturnType<typeof usePictures>;

/** Tells whether an entry was opened. */
export const isOpen = (entry: Entry): entry is OpenPicture =>
  entry.look !== undefined;

/** Gives the name to show for a picture, with its page when the file has several. */
export const titleOf = ({ file, page, look }: Entry): string =>
  page || (look && look.pages > 1)
    ? `${file.name}, page ${page + 1}`
    : file.name;

/** Gives the size of a picture in its file, which pages share. */
export const bytesOf = ({ file, look }: OpenPicture): number =>
  Math.round(file.size / look.pages);
