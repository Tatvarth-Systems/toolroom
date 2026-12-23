/** Returns the pages that are left when some are taken out, in their old order. */
export const remainingPages = (
  count: number,
  removed: readonly number[],
): number[] => {
  const gone = new Set(removed);
  return Array.from({ length: count }, (_, page) => page).filter(
    (page) => !gone.has(page),
  );
};
