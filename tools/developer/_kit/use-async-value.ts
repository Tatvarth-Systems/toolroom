import { useEffect, useState } from "react";

/** Runs a memoised async task and returns its result, or undefined while it is running or there is none. */
export const useAsyncValue = <T>(
  task: (() => Promise<T>) | null,
): T | undefined => {
  const [done, setDone] = useState<{
    task: () => Promise<T>;
    value: T;
  } | null>(null);
  useEffect(() => {
    if (!task) return;
    let live = true;
    task().then((value) => live && setDone({ task, value }));
    return () => {
      live = false;
    };
  }, [task]);
  return done?.task === task ? done?.value : undefined;
};
