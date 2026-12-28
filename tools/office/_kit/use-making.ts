"use client";

import { useRef, useState } from "react";

/** Runs a longer job that makes files one after the other, with progress and a way to stop. */
export const useMaking = () => {
  const [progress, setProgress] = useState<{ done: number; all: number }>();
  const [problem, setProblem] = useState("");
  const isStopped = useRef(false);

  /** Runs the job for each number up to `all`; undefined when it was stopped or failed. */
  const make = async <T>(
    all: number,
    each: (index: number) => Promise<T>,
    explain: (reason: unknown) => string,
  ): Promise<T[] | undefined> => {
    isStopped.current = false;
    setProblem("");
    setProgress({ done: 0, all });
    try {
      const made: T[] = [];
      for (let index = 0; index < all; index += 1) {
        if (isStopped.current) return undefined;
        made.push(await each(index));
        setProgress({ done: index + 1, all });
        // Gives the page a moment to draw the progress and to take a click.
        await new Promise((resolve) => setTimeout(resolve));
      }
      return made;
    } catch (reason) {
      setProblem(explain(reason));
      return undefined;
    } finally {
      setProgress(undefined);
    }
  };

  return {
    progress,
    problem,
    setProblem,
    make,
    stop: () => {
      isStopped.current = true;
    },
  };
};
