"use client";

import { useEffect, useRef, useState } from "react";

import type { MadeMedia, Report } from "./types";
import type { OpenMedia } from "./use-media";

/** How far the work on one file is. */
export type BatchState = {
  /** Settings the work was started with. */
  key: string;
  share?: number;
  made?: MadeMedia;
  error?: string;
};

/** Works on several files one after another. A result counts only for the settings it was made with. */
export const useBatch = (
  work: (
    entry: OpenMedia,
    options: { report: Report; signal: AbortSignal },
  ) => Promise<MadeMedia>,
  key: string,
) => {
  const [states, setStates] = useState<ReadonlyMap<number, BatchState>>(
    new Map(),
  );
  const [isBusy, setIsBusy] = useState(false);
  const running = useRef<AbortController>(undefined);
  useEffect(() => () => running.current?.abort(), []);

  /** Notes how far a file is. */
  const note = (id: number, state: BatchState) =>
    setStates((before) => new Map(before).set(id, state));

  /** Starts with the first file; one that fails doesn't stop the others. */
  const start = async (entries: readonly OpenMedia[]) => {
    running.current?.abort();
    const control = new AbortController();
    running.current = control;
    const { signal } = control;
    setIsBusy(true);
    setStates(new Map());
    for (const entry of entries) {
      if (signal.aborted) return;
      note(entry.id, { key, share: 0 });
      try {
        const made = await work(entry, {
          signal,
          report: (done, total) =>
            !signal.aborted &&
            note(entry.id, { key, share: total ? done / total : 0 }),
        });
        if (!signal.aborted) note(entry.id, { key, made });
      } catch (problem) {
        if (!signal.aborted)
          note(entry.id, { key, error: (problem as Error).message });
      }
    }
    if (!signal.aborted) setIsBusy(false);
  };

  /** Stops the work. Files that are finished stay. */
  const cancel = () => {
    running.current?.abort();
    setIsBusy(false);
    setStates(
      (before) =>
        new Map([...before].filter(([, state]) => !("share" in state))),
    );
  };

  /** Gives the state of a file, unless the settings have changed since. */
  const stateOf = (id: number): BatchState | undefined => {
    const state = states.get(id);
    return state?.key === key ? state : undefined;
  };

  return { start, cancel, isBusy, stateOf };
};
