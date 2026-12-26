"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  NO_PICTURE,
  NO_SOUND,
  PICTURE_UNREADABLE,
  SOUND_UNREADABLE,
} from "./problem-texts";
import { runJob } from "./run-job";
import type { MediaInfo, Pcm } from "./types";
import { unpackSound } from "./unpack-sound";

/** What a tool can't do without. A soundtrack may also be one that can only be copied, not read. */
export type Need = "picture" | "sound" | "soundtrack";

/** A file the visitor chose. It is still being opened while both `info` and `error` are missing. */
export type MediaEntry = {
  id: number;
  file: File;
  info?: MediaInfo;
  /** Unpacked sound, only where the engine can't read it. */
  pcm?: Pcm;
  error?: string;
};

/** A file that is ready to be worked on. */
export type OpenMedia = MediaEntry & { info: MediaInfo };

/** Tells whether a file is ready. */
export const isOpen = (entry: MediaEntry): entry is OpenMedia =>
  Boolean(entry.info && !entry.error);

/** Looks into a file and finds out whether a tool can use it. */
export const lookInto = async (
  file: File,
  need: Need,
  signal: AbortSignal,
): Promise<Pick<MediaEntry, "info" | "pcm" | "error">> => {
  let info: MediaInfo;
  try {
    info = await runJob("inspect", { file }, { signal });
  } catch (problem) {
    // The browser may know an audio format that the engine doesn't.
    const pcm = need === "picture" ? undefined : await unpackSound(file);
    if (!pcm) return { error: (problem as Error).message };
    const { channels, sampleRate } = pcm;
    return {
      pcm,
      info: {
        kind: "Audio",
        duration: channels[0].length / sampleRate,
        audio: { channels: channels.length, sampleRate, readable: true },
      },
    };
  }
  if (need === "picture") {
    if (!info.video) return { error: NO_PICTURE };
    return info.video.readable || info.video.codec
      ? { info }
      : { error: PICTURE_UNREADABLE };
  }
  if (!info.audio) return { error: NO_SOUND };
  if (info.audio.readable) return { info };
  const pcm = await unpackSound(file, info.audio);
  if (pcm) return { info, pcm };
  return need === "soundtrack" ? { info } : { info, error: SOUND_UNREADABLE };
};

/** Keeps the files of a tool and opens them one after another. */
export const useMedia = (need: Need) => {
  const [entries, setEntries] = useState<readonly MediaEntry[]>([]);
  const next = useRef(1);
  const queue = useRef(Promise.resolve());
  const control = useRef<AbortController>(undefined);
  useEffect(() => () => control.current?.abort(), []);

  /** Adds files, or replaces the ones that are there. */
  const add = useCallback(
    (files: readonly File[], replace = false) => {
      if (replace) control.current?.abort();
      if (replace || !control.current || control.current.signal.aborted)
        control.current = new AbortController();
      const { signal } = control.current;
      const added = files.map((file) => {
        const id = next.current;
        next.current += 1;
        return { id, file };
      });
      setEntries((before) => (replace ? added : [...before, ...added]));
      for (const { id, file } of added)
        queue.current = queue.current.then(async () => {
          if (signal.aborted) return;
          const found = await lookInto(file, need, signal);
          if (signal.aborted) return;
          setEntries((before) =>
            before.map((entry) =>
              entry.id === id ? { ...entry, ...found } : entry,
            ),
          );
        });
    },
    [need],
  );

  /** Takes a file off the list. */
  const remove = useCallback(
    (id: number) =>
      setEntries((before) => before.filter((entry) => entry.id !== id)),
    [],
  );

  /** Takes all files off the list. */
  const clear = useCallback(() => {
    control.current?.abort();
    setEntries([]);
  }, []);

  /** Moves a file to another place in the list. */
  const move = useCallback(
    (id: number, by: -1 | 1) =>
      setEntries((before) => {
        const from = before.findIndex((entry) => entry.id === id);
        const to = from + by;
        if (from < 0 || to < 0 || to >= before.length) return before;
        return before.with(from, before[to]).with(to, before[from]);
      }),
    [],
  );

  return { entries, add, move, remove, clear };
};
