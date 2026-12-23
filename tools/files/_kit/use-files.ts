"use client";

import { useCallback, useMemo, useState } from "react";

import { isSystemFile } from "./safe-path";
import type { PlacedFile } from "./types";

/** Files that the visitor gathered, with the ones that macOS and Windows hide in folders kept apart. */
export const useFiles = () => {
  const [all, setAll] = useState<readonly PlacedFile[]>([]);
  const [withSystem, setWithSystem] = useState(false);

  const files = useMemo(
    () => (withSystem ? all : all.filter(({ path }) => !isSystemFile(path))),
    [all, withSystem],
  );
  const systemCount = useMemo(
    () => all.filter(({ path }) => isSystemFile(path)).length,
    [all],
  );

  /** Adds files; one that was added before at the same place is replaced. */
  const add = useCallback(
    (added: readonly PlacedFile[]) =>
      setAll((current) => {
        const byPath = new Map(current.map((entry) => [entry.path, entry]));
        for (const entry of added) byPath.set(entry.path, entry);
        return [...byPath.values()];
      }),
    [],
  );

  /** Removes files by their place in `files`. */
  const remove = (ids: readonly number[]) => {
    const gone = new Set(ids.map((id) => files[id]));
    setAll(all.filter((entry) => !gone.has(entry)));
  };

  /** Empties the list. */
  const clear = useCallback(() => setAll([]), []);

  return {
    files,
    systemCount,
    withSystem,
    setWithSystem,
    add,
    remove,
    clear,
    empty: all.length === 0,
  };
};

export type FilesState = ReturnType<typeof useFiles>;
