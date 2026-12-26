"use client";

import { useEffect, useState } from "react";

import type { Levels } from "../_kit/loudness";
import { runJob } from "../_kit/run-job";
import type { OpenMedia } from "../_kit/use-media";

/** Measures files one after another and remembers what was found, by the number of the file. */
export const useLevels = (entries: readonly OpenMedia[]) => {
  const [found, setFound] = useState<ReadonlyMap<number, Levels | null>>(
    new Map(),
  );
  const next = entries.find(({ id }) => !found.has(id));
  useEffect(() => {
    if (!next) return;
    const control = new AbortController();
    const { id, file, pcm } = next;
    /** Notes a result; a file that can't be measured is only left without one. */
    const note = (levels: Levels | null) =>
      !control.signal.aborted &&
      setFound((before) => new Map(before).set(id, levels));
    void runJob(
      "measureLevels",
      { source: { file, pcm } },
      { signal: control.signal },
    ).then(note, () => note(null));
    return () => control.abort();
  }, [next]);
  return found;
};
