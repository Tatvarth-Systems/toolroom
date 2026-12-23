"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { usePastedImage } from "@/tools/security/_kit/use-pasted-image";

import type { Look } from "./look";
import { runJob } from "./run-job";

/** A picture the visitor added, ready to work on. */
export type OpenPicture = { id: number; file: File; look: Look };

export type Entry = { id: number; file: File; look?: Look; error?: string };

let nextId = 1;

/** Keeps the pictures a tool works on, opened one after another. With `single`, a new one replaces the last. */
export const usePictures = ({
  single = false,
  preview,
}: {
  single?: boolean;
  /** Longest side of a version to show on screen, when the tool needs one. */
  preview?: number;
} = {}) => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const isGone = useRef(false);
  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
    };
  }, []);

  /** Adds files and opens them. */
  const add = useCallback(
    (files: readonly File[]) => {
      const added: Entry[] = (single ? files.slice(0, 1) : files).map(
        (file) => ({ id: nextId++, file }),
      );
      setEntries((current) => (single ? added : [...current, ...added]));
      for (const { id, file } of added)
        runJob("look", { file, preview })
          .then((look) => ({ look }))
          .catch((problem: Error) => ({ error: problem.message }))
          .then((outcome) => {
            if (!isGone.current)
              setEntries((current) =>
                current.map((entry) =>
                  entry.id === id ? { ...entry, ...outcome } : entry,
                ),
              );
          });
    },
    [single, preview],
  );
  usePastedImage((file) => add([file]));

  /** Takes one picture off the list. */
  const remove = useCallback(
    (id: number) =>
      setEntries((current) => current.filter((entry) => entry.id !== id)),
    [],
  );

  /** Starts over. */
  const clear = useCallback(() => setEntries([]), []);

  return { entries, add, remove, clear };
};

export type PicturesState = ReturnType<typeof usePictures>;

/** Tells whether an entry was opened. */
export const isOpen = (entry: Entry): entry is OpenPicture =>
  entry.look !== undefined;
