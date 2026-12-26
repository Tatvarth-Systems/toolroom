/** Finds the last moment in a sorted list that isn't after the given one. */
export const snapBack = (times: readonly number[], to: number): number => {
  let found = 0;
  for (const time of times) {
    // Half a frame of tolerance, because players round the time they show.
    if (time > to + 0.01) break;
    found = Math.max(0, time);
  }
  return found;
};
