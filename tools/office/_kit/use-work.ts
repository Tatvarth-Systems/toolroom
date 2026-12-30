"use client";

import { useMemo, useState } from "react";

import { parseDay, todayIso, type DayNumber } from "@/lib/dates";
import { downloadText } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";

import {
  forgetWork,
  keepWork,
  loadWork,
  MOST_BYTES,
  readWorkFile,
  writeWorkFile,
} from "./work";

/** Day used while the page is built on the server, which can't know the visitor's date. */
const SERVER_DAY: DayNumber = 20_815;

/**
 * Keeps the work of an office tool: an example at first, or what the visitor chose to keep in this
 * browser. `example` and `restore` have to be defined outside the component. `example` also learns whether
 * it runs on the visitor's device, where it may look at the region.
 */
export const useWork = <T extends object>(
  slug: string,
  example: (today: DayNumber, onDevice: boolean) => T,
  restore: (saved: unknown) => T | undefined,
) => {
  const hydrated = useHydrated();
  const start = useMemo(() => {
    if (!hydrated) return { work: example(SERVER_DAY, false), kept: false };
    const saved = loadWork(slug);
    const work = saved === undefined ? undefined : restore(saved);
    return {
      work: work ?? example(parseDay(todayIso()) ?? SERVER_DAY, true),
      kept: saved !== undefined,
    };
  }, [hydrated, slug, example, restore]);
  const [changed, setChanged] = useState<T>();
  const [choice, setChoice] = useState<boolean>();
  const [problem, setProblem] = useState("");
  const work = changed ?? start.work;
  const isKept = choice ?? start.kept;

  /** Keeps work in the browser and says so when that fails. */
  const store = (next: T) =>
    setProblem(
      keepWork(slug, next)
        ? ""
        : "Your browser didn't allow saving. Use Save file instead.",
    );
  /** Replaces the work. */
  const replace = (next: T) => {
    setChanged(next);
    if (isKept) store(next);
    else setProblem("");
  };

  return {
    ready: hydrated,
    work,
    replace,
    /** Changes some fields of the work. */
    change: (patch: Partial<T>) => replace({ ...work, ...patch }),
    isKept,
    /** Turns saving in this browser on or off; off deletes what was kept. */
    setKept: (on: boolean) => {
      setChoice(on);
      setProblem("");
      if (on) store(work);
      else forgetWork(slug);
    },
    problem,
    save: () =>
      downloadText(
        writeWorkFile(slug, work),
        `${slug}.json`,
        "application/json",
      ),
    /** Opens a file saved earlier. */
    open: async (file: File) => {
      const saved =
        file.size > MOST_BYTES
          ? undefined
          : readWorkFile(slug, await file.text().catch(() => ""));
      const next = saved === undefined ? undefined : restore(saved);
      if (next) replace(next);
      else setProblem(`${file.name} is not a file saved by this tool.`);
    },
  };
};

export type Work = Pick<
  ReturnType<typeof useWork>,
  "isKept" | "setKept" | "problem" | "save" | "open"
>;
