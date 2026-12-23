/** Keeps the outcome of loading something, and loads it again next time if that failed. */
export const once = <T>(load: () => Promise<T>): (() => Promise<T>) => {
  let loaded: Promise<T> | undefined;
  return () =>
    (loaded ??= load().catch((problem: unknown) => {
      loaded = undefined;
      throw problem;
    }));
};
