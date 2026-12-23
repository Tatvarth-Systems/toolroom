"use client";

import { useEffect, useState } from "react";

import type { Made, Recipe } from "./make";
import { runJob } from "./run-job";
import { isOpen, type Entry, type OpenPicture } from "./use-pictures";

export type Result = { made?: Made; error?: string };

/** Waits a moment, so that moving a slider doesn't start work at every step. */
const PAUSE = 180;

/** Makes a new file from every picture by itself, one after another, and again when a setting changes. */
export const useResults = (
  entries: readonly Entry[],
  /** Gives what to do with a picture, or nothing while a setting is missing. */
  recipeFor: (picture: OpenPicture) => Recipe | undefined,
): ReadonlyMap<number, Result> => {
  const [done, setDone] = useState<
    ReadonlyMap<number, Result & { key: string }>
  >(new Map());

  const orders = entries.filter(isOpen).flatMap((picture) => {
    const recipe = recipeFor(picture);
    return recipe
      ? [
          {
            id: picture.id,
            file: picture.file,
            page: picture.page,
            key: JSON.stringify(recipe),
          },
        ]
      : [];
  });
  const next = orders.find(({ id, key }) => done.get(id)?.key !== key);
  const [id, file, page, key] = [next?.id, next?.file, next?.page, next?.key];

  useEffect(() => {
    if (id === undefined || !file || !key) return;
    const control = new AbortController();
    const timer = setTimeout(async () => {
      const result = await runJob(
        "make",
        { file, page, recipe: JSON.parse(key) as Recipe },
        control.signal,
      )
        .then((made): Result => ({ made }))
        .catch((problem: Error): Result => ({ error: problem.message }));
      if (!control.signal.aborted)
        setDone((current) => new Map(current).set(id, { ...result, key }));
    }, PAUSE);
    return () => {
      clearTimeout(timer);
      control.abort();
    };
  }, [id, file, page, key]);

  return new Map(
    orders.flatMap((order) => {
      const result = done.get(order.id);
      return result?.key === order.key ? [[order.id, result] as const] : [];
    }),
  );
};
